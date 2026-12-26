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
