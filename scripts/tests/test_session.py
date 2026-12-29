"""Offline checks for session safety, consent scope and privacy."""
import datetime as dt
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import check_freshness
import export_contribution
import generate_plan as gen
import plan_runtime as rt
import probe
import sanitize_snapshot
import validate_actions
from test_optimizer import make_originos_probe_fixture, make_hyperos_probe_fixture, make_generic_aosp_probe_fixture


class SessionTests(unittest.TestCase):
    def setUp(self):
        self.phone = make_originos_probe_fixture()

    def test_target_scope(self):
        plan = gen.build_plan(self.phone, fix_play_links=True)
        self.assertEqual([a["kind"] for a in rt.actions(plan)], ["links", "links"])
        self.assertFalse(rt.actions(gen.build_plan(self.phone, mode="battery")))
        self.assertFalse(rt.actions(gen.build_plan(self.phone)))
        self.assertFalse(gen.build_plan(self.phone, fix_gps=True)["battery_settings"])
        with self.assertRaises(ValueError):
            gen.build_plan(self.phone, fix_gps=True, reduce_scans=True)
        self.phone["permissions_user0"]["com.google.android.apps.maps"]["android.permission.RECORD_AUDIO"] = False
        mic = rt.actions(gen.build_plan(self.phone, maps_mic=True))
        self.assertEqual([a["key"] for a in mic], ["com.google.android.apps.maps android.permission.RECORD_AUDIO"])

    def test_custom_priority_and_narrow_scope(self):
        cats = self.phone["installed_categories"]
        cats["messaging_core"] = [f"com.example.chat{i}" for i in range(24)] + ["com.zing.zalo"]
        plan = gen.build_plan(self.phone, custom_keep=["com.vnid"])
        self.assertEqual(len(plan["core_whitelist"]), 18)
        for pkg in ("com.zing.zalo", "com.vnid", "com.google.android.gms", "com.revolut.revolut"):
            self.assertIn(pkg, plan["core_whitelist"])
        plan = gen.build_plan(self.phone, only_apps=["com.zing.zalo"])
        self.assertEqual(plan["core_whitelist"], ["com.zing.zalo"])
        self.assertEqual(len(rt.actions(plan)), 5)
        summary = gen.render_summary_md(plan)
        for row in rt.actions(plan):
            self.assertIn(row["key"], summary)
        self.assertIn("[device] idle", summary)
        self.assertIn("POST_NOTIFICATIONS", summary)

    def test_trim_preserves_appops_and_stricter_bucket(self):
        self.phone["standby_buckets"]["com.facebook.katana"] = 45
        rows = rt.actions(gen.build_plan(self.phone, trim_apps=["com.facebook.katana", "com.android.chrome"]))
        self.assertEqual([(r["kind"], r["key"]) for r in rows], [("idle", "com.android.chrome")])

    def test_removal_policy(self):
        for pkg in ("com.bbk.appstore", "com.android.vending", "com.vnid", "com.zing.zalo",
                    "com.VCB", "com.example.newbank", "com.vinfast.mobile", "com.miui.analytics"):
            with self.subTest(pkg=pkg), self.assertRaises(ValueError):
                gen.build_plan(self.phone, debloat_packages=[pkg])
        self.phone["roles"]["BROWSER"] = "com.vivo.browser"
        with self.assertRaises(ValueError):
            gen.build_plan(self.phone, debloat_packages=["com.vivo.browser"])
        with self.assertRaises(ValueError):
            gen.build_plan(make_generic_aosp_probe_fixture(), debloat_packages=["com.vivo.gamecube"])
        hyper = make_hyperos_probe_fixture()
        for risky in ("com.miui.analytics", "com.miui.msa.global"):
            with self.subTest(hyperos_risky=risky), self.assertRaises(ValueError):
                gen.build_plan(hyper, debloat_packages=[risky])

    def test_no_reuse_or_unknown_recovery(self):
        with tempfile.TemporaryDirectory() as tmp:
            src, dest = Path(tmp) / "probe.json", Path(tmp) / "session"
            src.write_text(json.dumps(self.phone))
            args = ["--probe", str(src), "--out-dir", str(dest)]
            self.assertEqual(gen.main(args + ["--debloat-safe"]), 2)
            self.assertFalse(dest.exists())
            self.assertEqual(gen.main(args + ["--reduce-scans"]), 0)
            original = (dest / "run_plan.py").read_bytes()
            self.assertEqual(gen.main(args), 2)
            self.assertEqual(original, (dest / "run_plan.py").read_bytes())
            self.assertNotIn(b"TEST_A", original)

    def test_device_binding_and_profile(self):
        plan = gen.build_plan(self.phone)
        with patch.object(rt, "PLAN", plan, create=True), patch.object(rt, "adb", return_value="TEST_B\n"):
            with self.assertRaises(rt.Blocked):
                rt.bind(None)
            for suffix in (["10"], ["0", "0"]):
                with patch.object(rt, "shell", side_effect=[plan["model"], plan["build"], *suffix]):
                    with self.assertRaises(rt.Blocked):
                        rt.guard()
        self.phone["device"]["serial"] = "[REDACTED_SERIAL]"
        with self.assertRaises(ValueError):
            gen.build_plan(self.phone)

    def test_pending_recovery_and_external_change(self):
        row = {"kind": "setting", "key": "global.wifi_scan_always_enabled", "value": "0", "old": "1", "status": "pending"}
        with patch.object(rt, "save"), patch.object(rt, "log"), patch.object(rt, "write") as write:
            with patch.object(rt, "read", return_value="2"), self.assertRaises(rt.Blocked):
                rt.change(row, {}, True)
            write.assert_not_called()
            with patch.object(rt, "read", return_value="0"), self.assertRaises(rt.Blocked):
                rt.change(row, {}, True)
            self.assertEqual(row["status"], "restoring")
            with patch.object(rt, "read", side_effect=["0", "1"]):
                rt.change(row, {}, True)
            self.assertEqual(row["status"], "restored")

    def test_no_unscoped_bucket_fallback(self):
        with patch.object(rt, "shell", side_effect=rt.Blocked("denied")) as shell:
            with self.assertRaises(rt.Blocked):
                rt.write({"kind": "bucket", "key": "com.zing.zalo"}, "10")
            shell.assert_called_once_with("am", "set-standby-bucket", "--user", "0", "com.zing.zalo", "active")

    def test_unknown_reads_block(self):
        with patch.object(rt, "shell", return_value=""):
            for kind, key in [("perm", "com.x.app android.permission.RECORD_AUDIO"), ("installed", "com.x.app"),
                              ("links", rt.PLAY), ("idle", "com.x.app"), ("appops", "com.x.app WAKE_LOCK"),
                              ("setting", "system.foo"), ("bucket", "com.x.app")]:
                with self.subTest(kind=kind), self.assertRaises(rt.Blocked):
                    rt.read({"kind": kind, "key": key})
        self.assertEqual(probe.parse_appops_block("PKG=com.foo\nOP=WAKE_LOCK\n"), {"com.foo": {}})

    def test_no_wrong_bucket_evidence(self):
        for name, expected in [("active", {5, 10}), ("working_set", {20}), ("frequent", {30}), ("rare", {40})]:
            a = {"type": "standby_bucket", "package": "com.x.chat", "bucket": name}
            for val in (5, 10, 20, 30, 40, 45, 100):
                self.assertEqual(export_contribution._action_verified_in_log(
                    a, [f"[OK] bucket com.x.chat = {val}"], set()), val in expected)
        self.assertEqual(export_contribution.build_contribution_markdown(
            self.phone, {"actions": [a]}, "[OK] bucket com.x.chat = 40")[1], [])

    def test_unknown_rom_and_cache_conflict(self):
        phone = make_hyperos_probe_fixture()
        now = dt.date(2026, 12, 25)
        phone["device"]["build_display"] = "OS3.0.1.0.CN"
        result = check_freshness.evaluate_freshness(phone, today=now)
        self.assertIn("unknown_or_new_rom", result["reasons"])
        cache = {result["cache_key"]: {"cached_at": now.isoformat(), "actions": ["private"]}}
        fresh = check_freshness.evaluate_freshness(phone, "[MISMATCH]", cache, today=now)
        self.assertTrue(fresh["research_needed"])
        self.assertFalse(fresh["cache_hit"])
        for brand, rom in (("vivo", "FuntouchOS"), ("OnePlus", "OxygenOS")):
            self.assertEqual(probe.detect_os_family({"ro.product.brand": brand, "ro.build.display.id": rom}), "generic_aosp")

    def test_community_rechecks_rom_and_live_state(self):
        self.phone["device"]["rom_version"] = "OriginOS 6"
        a = dict(type="settings_put", id="change_feed", title="Disable feed", namespace="system",
                 key="hiboard_enabled", value="0", original_value="1", risk_tier=3, confirmations=2,
                 source_url="https://example.org/source", published_at=dt.date.today().isoformat(),
                 rom_version="OriginOS 6", second_source_url="https://example.net/test")
        for context, update, code in [(None, {}, "PROBE_REQUIRED"), (self.phone, {"original_value":"0"}, "BASELINE_MISMATCH"),
                                      (self.phone, {"rom_version":"ColorOS 16"}, "ROM_MISMATCH"),
                                      (self.phone, {"second_source_url":a["source_url"]}, "SECOND_SOURCE_REQUIRED")]:
            valid, bad = validate_actions.validate_actions_payload({"actions":[dict(a, **update)]}, context)
            self.assertFalse(valid)
            self.assertEqual(bad[0]["reason"], code)
        plan = gen.build_plan(self.phone, extra_actions_payload={"actions":[a]})
        with patch.object(rt, "packages", return_value={"com.x.app"}), patch.object(rt, "read", return_value="0"):
            with self.assertRaises(rt.Blocked):
                rt.preflight(rt.actions(plan))

    def test_private_apps_in_nested_data(self):
        raw = {"device":{"binding":{"digest":"localhash"}}, "battery":{"top_apps":[{"packages":["com.vnid", "vn.local.pay"]}]},
               "appops_user0":{"com.unlisted.private":{}}, "line":"app com.unknown.bank"}
        cleaned = sanitize_snapshot.sanitize_content(json.dumps(raw), redact_serial=True)
        for private in ("localhash", "com.vnid", "vn.local.pay", "com.unlisted.private", "com.unknown.bank"):
            self.assertNotIn(private, cleaned)
        json.loads(cleaned)


    def test_store_handler_and_absent_package(self):
        plan = gen.build_plan(self.phone, fix_play_links=True)
        with patch.object(rt, "PLAN", plan, create=True), patch.object(rt, "log") as log:
            with patch.object(rt, "shell", side_effect=["com.android.vending/.Main", "com.bbk.appstore/.Main"]) as shell:
                with self.assertRaises(rt.Blocked):
                    rt.verify([], False)
                self.assertEqual(shell.call_count, 2)
                self.assertNotIn("[OK] play_links", str(log.call_args_list))
            for kind, key, old in (("installed", "com.vivo.gamecube", False),
                                   ("perm", "com.google.android.apps.maps android.permission.RECORD_AUDIO", True)):
                row = dict(kind=kind, key=key, old=old, value=old, status="untouched")
                with patch.object(rt, "read", return_value=old), patch.object(rt, "write") as write:
                    rt.change(row, {}, False)
                    rt.change(row, {}, True)
                    write.assert_not_called()

    def test_rejected_appops_and_no_hidden_default(self):
        plan = gen.build_plan(self.phone, only_apps=["com.example.regional"])
        rows = rt.actions(plan)
        with patch.object(rt, "PLAN", plan, create=True), patch.object(rt, "log"), patch.object(rt, "packages", return_value={"com.example.regional"}):
            with patch.object(rt, "read", side_effect=["ignore", "ignore", "ignore", "40", False]):
                rt.preflight(rows)
            self.assertEqual([r["old"] for r in rows], ["ignore", "ignore", "ignore", "40", False])
            with patch.object(rt, "read", side_effect=["ignore", "ignore", "ignore", "10", True]):
                with self.assertRaises(rt.Blocked):
                    rt.verify(rows, False)
            with patch.object(rt, "packages", side_effect=rt.Blocked("list failed")):
                with self.assertRaises(rt.Blocked):
                    rt.preflight(rows)

    def test_adb_resolves_shim_via_shutil_which(self):
        ok = subprocess.CompletedProcess(args=[], returncode=0, stdout=b"package:a\r\r\npackage:b\r\r\n", stderr=b"")
        with patch.object(rt.shutil, "which", return_value=r"C:\fake\adb.cmd"), \
             patch.object(rt.subprocess, "run", return_value=ok) as run_mock:
            out = rt.adb("get-serialno")
        self.assertEqual(out, "package:a\npackage:b\n")
        self.assertEqual(out.splitlines(), ["package:a", "package:b"])
        self.assertEqual(run_mock.call_args[0][0], [r"C:\fake\adb.cmd", "get-serialno"])

        with patch.object(rt.shutil, "which", return_value=None), \
             patch.object(rt.subprocess, "run", return_value=ok) as run_mock:
            out = rt.adb("get-serialno")
        self.assertEqual(out, "package:a\npackage:b\n")
        self.assertEqual(out.splitlines(), ["package:a", "package:b"])
        self.assertEqual(run_mock.call_args[0][0], ["adb", "get-serialno"])

    def test_wireless_fallback_warning_dual_bind_and_checked_reader(self):
        from device_policy import digest
        import notification_guide as guide

        # 1. Wireless probe without ro.serialno emits explicit fallback warning
        wireless_no_hw = json.loads(json.dumps(self.phone))
        wireless_no_hw["device"]["transport"] = "wireless"
        wireless_no_hw["device"]["binding"] = {
            "salt": "s0",
            "digest": digest(["s0", "192.168.1.25:38421"]),
            "source": "transport",
        }
        plan_no_hw = gen.build_plan(wireless_no_hw)
        self.assertTrue(any("ro.serialno" in w for w in plan_no_hw["warnings"]))

        # 2. plan_runtime.bind(None) auto-selects USB when dual USB+wireless share the same ro.serialno
        hw_phone = json.loads(json.dumps(self.phone))
        hw_phone["device"]["transport"] = "wireless"
        hw_phone["device"]["binding"] = {
            "salt": "s1",
            "digest": digest(["s1", "HW_SAME_1"]),
            "source": "ro.serialno",
        }
        plan_hw = gen.build_plan(hw_phone)

        def dual_same_adb(*args):
            if args == ("get-serialno",):
                raise rt.Blocked("more than one device")
            if args == ("devices",):
                return "List of devices attached\nUSB_SAME\tdevice\n192.168.1.25:41902\tdevice\n"
            if len(args) >= 4 and args[2] == "shell" and "ro.serialno" in args[3]:
                return "HW_SAME_1\n"
            raise AssertionError(f"Unexpected adb call: {args}")

        def dual_diff_adb(*args):
            if args == ("get-serialno",):
                raise rt.Blocked("more than one device")
            if args == ("devices",):
                return "List of devices attached\nUSB_SAME\tdevice\n192.168.1.30:41902\tdevice\n"
            if len(args) >= 4 and args[2] == "shell" and "ro.serialno" in args[3]:
                return "HW_SAME_1\n" if args[1] == "USB_SAME" else "HW_OTHER_2\n"
            raise AssertionError(f"Unexpected adb call: {args}")

        with patch.object(rt, "PLAN", plan_hw, create=True):
            with patch.object(rt, "adb", side_effect=dual_same_adb):
                self.assertEqual(rt.bind(None), "USB_SAME")
            with patch.object(rt, "adb", side_effect=dual_diff_adb):
                with self.assertRaises(rt.Blocked):
                    rt.bind(None)

        # 3. notification_guide.checked_reader survives wireless port change with matching ro.serialno
        def fake_shell(serial, *args, **kwargs):
            cmd = args[1]
            if cmd == "getprop ro.serialno":
                return 0, "HW_SAME_1\n", ""
            if cmd == "am get-current-user":
                return 0, "0\n", ""
            if cmd == "getprop ro.product.model":
                return 0, hw_phone["device"]["model"] + "\n", ""
            if cmd == "getprop ro.build.display.id":
                return 0, hw_phone["device"]["build_display"] + "\n", ""
            return 0, "", ""

        with patch.object(probe, "pick_device", return_value=("192.168.1.25:41902", "device")), \
             patch.object(probe, "_run_adb", side_effect=fake_shell):
            reader = guide.checked_reader(hw_phone, None)
            self.assertEqual(reader("am get-current-user"), "0")

        def fake_shell_other(serial, *args, **kwargs):
            if args[1] == "getprop ro.serialno":
                return 0, "HW_OTHER_2\n", ""
            return fake_shell(serial, *args, **kwargs)

        with patch.object(probe, "pick_device", return_value=("192.168.1.25:41902", "device")), \
             patch.object(probe, "_run_adb", side_effect=fake_shell_other):
            with self.assertRaises(ValueError):
                guide.checked_reader(hw_phone, None)

    def test_wireless_review_hardening_edge_cases(self):
        import device_policy as dp
        import notification_guide as guide

        # 1. Placeholder serials rejected in both device_policy and standalone plan_runtime
        for bad in ("", "unknown", "NULL", "default", "0123456789ABCDEF", "1234567890abcdef", "0000000000000000", "ffffffff"):
            self.assertEqual(dp.valid_hw_serial(bad), "", bad)
            self.assertEqual(rt._valid_hw(bad), "", bad)
        self.assertEqual(dp.valid_hw_serial("0123456789ABCDEF", "10AFBU1DZH0029N"), "10AFBU1DZH0029N")

        # 2. Transport classification handles usb:1-2, uppercase mDNS, and legacy _adb._tcp
        self.assertFalse(dp.is_wireless_transport("usb:1-2"))
        self.assertFalse(rt._is_wireless("usb:1-2"))
        self.assertFalse(dp.is_ip_port_transport("usb:1-2"))
        self.assertFalse(rt._is_ip_port("usb:1-2"))
        for w in ("192.168.1.25:38421", "[fe80::1%en0]:38421", "adb-XYZ._ADB-TLS-CONNECT._TCP", "adb-XYZ._adb._tcp"):
            self.assertTrue(dp.is_wireless_transport(w), w)
            self.assertTrue(rt._is_wireless(w), w)

        # 3. Unknown/tampered binding source and malformed binding rejected fail-closed
        for bad_binding in (
            "not-a-dict",
            {"source": "ro.serialno"},
            {"salt": "s", "digest": "d", "source": "ro.boot.serialno"},
            {"salt": "s", "digest": "d", "source": None},
            {"salt": "s", "digest": "d", "source": ""},
        ):
            bad_phone = json.loads(json.dumps(self.phone))
            bad_phone["device"]["binding"] = bad_binding
            with self.assertRaises(ValueError):
                gen.build_plan(bad_phone)
            with patch.object(rt, "PLAN", {"binding": bad_binding}, create=True):
                with self.assertRaises(rt.Blocked):
                    rt.bind(None)
            with patch.object(probe, "pick_device", return_value=("TEST_A", "device")):
                with self.assertRaises(ValueError):
                    guide.checked_reader(bad_phone, None)

        # 4. Cold ADB daemon startup banner on stderr passes adb() without tripping bind()
        cold = subprocess.CompletedProcess(
            args=[],
            returncode=0,
            stdout=b"192.168.1.25:41902\r\n",
            stderr=b"* daemon not running; starting now at tcp:5037\r\n* daemon started successfully\r\n",
        )
        with patch.object(rt.subprocess, "run", return_value=cold):
            self.assertEqual(rt.adb("get-serialno"), "192.168.1.25:41902\n")

        # 5. plan_runtime.bind(None): 0 devices, 1 offline device, timeout (no redundant call), dual wireless, USB<->WiFi
        hw_phone = json.loads(json.dumps(self.phone))
        hw_phone["device"]["binding"] = {
            "salt": "s2",
            "digest": dp.digest(["s2", "HW_VIVO_1"]),
            "source": "ro.serialno",
        }
        plan_hw = gen.build_plan(hw_phone)

        with patch.object(rt, "PLAN", plan_hw, create=True):
            with patch.object(rt, "adb", side_effect=[rt.Blocked("no devices"), "List of devices attached\n"]):
                with self.assertRaisesRegex(rt.Blocked, "No ADB device attached"):
                    rt.bind(None)
            with patch.object(rt, "adb", side_effect=[rt.Blocked("offline"), "List of devices attached\n192.168.1.25:38421\toffline\n"]):
                with self.assertRaisesRegex(rt.Blocked, r"Device not ready \(offline\)"):
                    rt.bind(None)
            with patch.object(rt, "adb", side_effect=[rt.Blocked("ADB unavailable or timed out")]) as mock_adb:
                with self.assertRaisesRegex(rt.Blocked, "ADB unavailable or timed out"):
                    rt.bind(None)
                self.assertEqual(mock_adb.call_count, 1)
            # Simultaneous healthy + offline fails closed
            with patch.object(rt, "adb", side_effect=[rt.Blocked("more"), "List of devices attached\n192.168.1.25:41902\tdevice\n192.168.1.25:38421\toffline\n"]):
                with self.assertRaisesRegex(rt.Blocked, "Multiple devices attached"):
                    rt.bind(None)

            # Dual wireless (mDNS + IP:port) same phone prefers IP:port; ro.serialno error falls back to ro.boot.serialno
            def dual_wireless_fallback(*args):
                if args == ("get-serialno",):
                    raise rt.Blocked("more than one device")
                if args == ("devices",):
                    return "List of devices attached\nadb-HW-abc._adb-tls-connect._tcp.\tdevice\n192.168.1.25:41902\tdevice\n"
                if len(args) >= 4 and args[2] == "shell" and "ro.serialno" in args[3]:
                    raise rt.Blocked("selinux stderr")
                if len(args) >= 4 and args[2] == "shell" and "ro.boot.serialno" in args[3]:
                    return "HW_VIVO_1\n"
                raise AssertionError(f"Unexpected adb call: {args}")

            with patch.object(rt, "adb", side_effect=dual_wireless_fallback):
                self.assertEqual(rt.bind(None), "192.168.1.25:41902")

            # Cross-transport: USB <-> Wi-Fi with matching ro.serialno
            for transport in ("USB_VIVO_1", "192.168.1.25:50001"):
                def cross_adb(*args, t=transport):
                    if args == ("get-serialno",):
                        return t + "\n"
                    if len(args) >= 4 and args[2] == "shell" and "ro.serialno" in args[3]:
                        return "HW_VIVO_1\n"
                    raise AssertionError(f"Unexpected adb call: {args}")
                with patch.object(rt, "adb", side_effect=cross_adb):
                    self.assertEqual(rt.bind(None), transport)

        # 6. notification_guide.checked_reader falls back to ro.boot.serialno when ro.serialno fails
        def boot_serial_shell(serial, *args, **kwargs):
            cmd = args[1]
            if cmd == "getprop ro.serialno":
                return 1, "", "selinux denied"
            if cmd == "getprop ro.boot.serialno":
                return 0, "HW_VIVO_1\n", ""
            if cmd == "am get-current-user":
                return 0, "0\n", ""
            if cmd == "getprop ro.product.model":
                return 0, hw_phone["device"]["model"] + "\n", ""
            if cmd == "getprop ro.build.display.id":
                return 0, hw_phone["device"]["build_display"] + "\n", ""
            return 0, "", ""

        with patch.object(probe, "pick_device", return_value=("192.168.1.25:50001", "device")), \
             patch.object(probe, "_run_adb", side_effect=boot_serial_shell):
            reader = guide.checked_reader(hw_phone, None)
            self.assertEqual(reader("am get-current-user"), "0")

        # 7. probe.pick_device fails closed when offline entry coexists with wireless device
        def mixed_offline(serial, *args, timeout=20):
            if args[:2] == ("devices", "-l"):
                return 0, "List of devices attached\n192.168.1.25:41902\tdevice\n192.168.1.25:38421\toffline\n", ""
            return 0, "", ""

        with patch.object(probe.shutil, "which", return_value="/usr/bin/adb"), \
             patch.object(probe, "_run_adb", side_effect=mixed_offline):
            with self.assertRaisesRegex(RuntimeError, "MULTIPLE_DEVICES"):
                probe.pick_device(None)

    def test_prelanding_mitigations_notify_scope_diagnostics_error_trials_tmp_and_timeout(self):
        import notification_diagnostics as ndiag
        import notification_trials as ntrials

        # 1. Non-notification app in --only-apps is NOT forced into notify_checks when probe.notifications exists
        phone = json.loads(json.dumps(self.phone))
        phone["notifications"] = {"system": {}, "apps": {"com.zing.zalo": {}}, "unavailable": []}
        plan = gen.build_plan(phone, only_apps=["com.example.utility"])
        self.assertNotIn("com.example.utility", plan["notify_checks"])
        self.assertTrue(any("Check the app notification status" in w and "com.example.utility" in w for w in plan["warnings"]))

        # 2. notification_diagnostics surfaces diagnostic_error on TimeoutExpired / nonzero exit, and generate_plan warns
        def timeout_run(*args, **kwargs):
            raise subprocess.TimeoutExpired(cmd="adb", timeout=35)

        res_timeout = ndiag.collect(timeout_run, "SER", ["com.zing.zalo"], {10100: ["com.zing.zalo"]}, {}, set(), {}, 36)
        self.assertEqual(res_timeout.get("diagnostic_error"), "timed_out")
        res_err = ndiag.collect(lambda *a, **k: (1, "", "err"), "SER", ["com.zing.zalo"], {10100: ["com.zing.zalo"]}, {}, set(), {}, 36)
        self.assertEqual(res_err.get("diagnostic_error"), "adb_exit_1")
        phone["notifications"]["diagnostic_error"] = "timed_out"
        plan_warn = gen.build_plan(phone, only_apps=["com.zing.zalo"])
        self.assertTrue(any("Notification diagnostics were incomplete (timed_out)" in w for w in plan_warn["warnings"]))

        # 3. notification_trials.save survives a pre-existing stale .tmp file
        with tempfile.TemporaryDirectory() as td:
            trials_path = Path(td) / "trials.json"
            ntrials.save(trials_path, {"model": "M", "build": "B", "trials": []}, initial=True)
            (Path(td) / "trials.json.tmp").write_text("stale", encoding="utf8")
            ntrials.save(trials_path, {"model": "M", "build": "B", "trials": [{"ok": True}]})
            self.assertEqual(json.loads(trials_path.read_text(encoding="utf8"))["trials"], [{"ok": True}])

        # 4. probe._read_hw_serial catches TimeoutExpired and falls back to ro.boot.serialno
        def timeout_then_ok(serial, *args, timeout=10):
            if args[-1] == "ro.serialno":
                raise subprocess.TimeoutExpired(cmd="adb", timeout=timeout)
            return 0, "HW_FALLBACK_99\n", ""

        with patch.object(probe, "_run_adb", side_effect=timeout_then_ok):
            self.assertEqual(probe._read_hw_serial("192.168.1.25:38421"), "HW_FALLBACK_99")
