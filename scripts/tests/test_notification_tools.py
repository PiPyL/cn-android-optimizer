"""Notification metadata, Settings, and timing checks. No real phone or messages."""
import datetime
import json
from pathlib import Path
import shlex
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import test_optimizer as fixture
from device_policy import digest
import notification_diagnostics as diag
import notification_guide as guide
import notification_trials as trials
import plan_runtime as rt
import probe

ZALO = "com.zing.zalo"
OTHER = "org.example.localbank"
AWK = unittest.skipUnless(shutil.which("awk"), "Device filter test requires a local awk")


def run_filter(command, source):
    # Execute the actual on-device filter, never the adb command or shell.
    parts = shlex.split(command)
    return subprocess.run(parts[parts.index("awk"):], text=True, encoding="utf-8", input=source,
                          capture_output=True, check=True).stdout.strip()


class Diagnostics(unittest.TestCase):
    def setUp(self):
        self.targets = {ZALO: 10042, OTHER: 10043}
        self.sections = {"PERM_" + ZALO: " User 0: stopped=true suspended=false enabled=0 hidden=false\n"
                                       " User 999: stopped=false enabled=2"}
        self.net = ("ZEN 2\nLOCK 0\nSAVER 1\nRestrict background status: enabled\n"
                    "Restrict background whitelisted UIDs: 10042 100420\n"
                    "Restrict background blacklisted UIDs: 10043\nFSI 1 USE_FULL_SCREEN_INTENT: ignore\n")

    def test_modes(self):
        for op in rt.OPS:
            sample = f"PKG={ZALO}\nOP={op}\nNo operations.\nDefault mode: allow\n"
            self.assertEqual(probe.parse_appops_block(sample)[ZALO][op], "allow")
            for bad in ("", "No operations.\nDefault mode: ???", f"{op}: allow\n{op}: deny", "Uid mode: allow"):
                self.assertRaises(rt.Blocked, rt.appop_mode, bad, op)

    def test_uid_scope_and_unknowns(self):
        data = diag.analyze(self.net, self.targets, self.sections, {OTHER}, {ZALO: True}, 34)
        self.assertTrue(data["system"]["dnd"])
        self.assertFalse(data["system"]["lock_screen"])
        a, b = data["apps"].values()
        self.assertTrue(a["permission"] and a["stopped"] and a["data_exempt"])
        self.assertEqual(a["full_screen_op"], "ignore")
        self.assertFalse(a["disabled"])
        self.assertFalse(b["data_exempt"])
        self.assertTrue(b["data_denied"] and b["disabled"])
        self.assertIsNone(b["stopped"])
        self.assertIsNone(b["channels"])
        unavailable = diag.collect(lambda *a, **kw: (1, "", ""), "device", [OTHER], {}, {}, set(), {}, 29)
        self.assertIsNone(unavailable["apps"][OTHER]["permission"])
        self.assertIsNone(unavailable["apps"][OTHER]["data_denied"])
        self.assertIsNone(unavailable["system"]["data_saver"])

    @AWK
    def test_on_device_channel_redaction(self):
        command = diag.commands(self.targets, 34)
        self.assertNotIn("--noredact", command)
        command = command[command.index("dumpsys notification"):].split('\necho "FSI')[0]
        raw = """AppSettings: com.zing.zalo (10042) importance=DEFAULT
 NotificationChannel{mId='incoming_calls', mName=PrivateName, mDescription=, mImportance=0, mSound=null, mDeleted=false}
 NotificationChannel{mId='chat_123456', mName=PrivateName, mDescription=, mImportance=2, mDeleted=false}
 NotificationChannel{mId='calls', mName=PrivateName, mDescription=, mImportance=0, mDeleted=true}
 AppSettings: com.zing.zalo (99910042) importance=NONE
 NotificationChannel{mId='calls', mName=PrivateName, mImportance=0, mDeleted=false}
 AppSettings: org.example.localbank (10043) importance=NONE
 NotificationChannel{mId='customer', mName=PrivateName, mImportance=4, mDeleted=false}
"""
        reduced = run_filter(command, raw)
        self.assertEqual(reduced, "APP 1 on\nCHANNEL 1 call 0 silent\nCHANNEL 1 other 2 unknown\nAPP 2 off\nCHANNEL 2 other 4 unknown")
        data = diag.analyze(self.net + reduced, self.targets, self.sections, set(), {}, 34)
        a, b = data["apps"].values()
        self.assertEqual(a["channels"]["calls_blocked"], 1)
        self.assertEqual(a["channels"]["quiet"], 1)
        self.assertFalse(b["notifications_enabled"])
        self.assertNotIn("PrivateName", json.dumps(data))

    def test_prioritize_and_manual_fallback(self):
        phone = fixture.make_originos_probe_fixture()
        phone["notifications"] = diag.analyze(self.net, self.targets, self.sections, set(), {ZALO: False}, 34)
        phone["notifications"]["unavailable"] = ["com.not.here"]
        self.assertEqual(guide.priorities(phone, "com.not.here", "delay"), ["missing"])
        self.assertEqual(guide.priorities(phone, OTHER, "sms"), ["sms"])
        self.assertEqual(guide.priorities(phone, ZALO, "call")[:3], ["open", "notify", "call"])
        self.assertIn("fullscreen", guide.priorities(phone, ZALO, "call"))
        self.assertIn("sleep", guide.priorities(phone, ZALO, "overnight"))
        self.assertIn("bank", guide.priorities(phone, OTHER, "bank"))
        self.assertIn("data", guide.priorities(phone, OTHER, "bank"))
        for family in guide.FAMILY:
            phone["device"]["os_family"] = family
            steps = list(guide.guide(phone, ZALO, "delay", "vi", {"Tự khởi động"}, ["open"]))
            self.assertEqual(steps[0]["check"], "start")
            self.assertTrue(steps[0]["observed"])
            self.assertNotIn("open", [s["check"] for s in steps])
            self.assertLessEqual(len(steps), 3)
        for label in ("Permitir atividade em segundo plano", "Без ограничений", "Tanpa batasan", "بلا قيود"):
            steps = list(guide.guide(phone, ZALO, "delay", "en", {label}))
            self.assertEqual(steps[0]["label"], label)
            self.assertTrue(steps[0]["observed"])
        self.assertNotIn("power", guide.priorities(phone, ZALO, "silent"))
        phone["device"]["sdk"] = 32
        self.assertNotIn("fullscreen", guide.priorities(phone, ZALO, "call"))

    def test_guard_and_screen_rejection(self):
        phone = fixture.make_originos_probe_fixture()
        phone["device"]["binding"] = {"salt": "x", "digest": digest(["x", "real"])}
        with patch.object(probe, "pick_device", return_value=("other", "device")):
            self.assertRaises(ValueError, guide.checked_reader, phone, None)
        for focus in ("u0 com.bank/.Settings", "u999 com.android.settings/.Settings", ""):
            self.assertRaises(ValueError, guide.screen_labels, lambda _: focus, "generic_aosp")

    @AWK
    def test_screen_filters_private_and_unsupported_labels(self):
        def read(cmd):
            if "mCurrentFocus" in cmd:
                return "mCurrentFocus=Window{xxx u0 com.android.settings/.Settings}"
            return run_filter(cmd, '<node package="com.android.settings" text="PrivateName"/>'
                              '<node package="com.android.settings" text="无限制"/>'
                              '<node package="com.bank" text="Calls"/>'
                              '<node package="com.android.settings" text="Sound" password="true"/>')
        self.assertEqual(guide.screen_labels(read, "xiaomi_hyperos"), {"无限制"})

    def test_removals_last_and_drift_does_not_block_unrelated_restores(self):
        rows = [{"key": "com.example.browser", "kind": "installed"}, {"key": ZALO, "kind": "idle"}]
        with patch.object(rt, "PLAN", {"core_whitelist": [ZALO]}, create=True):
            self.assertEqual([pkg for pkg, group in rt.batches(rows)], [ZALO, None])
        with patch.object(rt, "guard"), patch.object(rt, "change", side_effect=[rt.Blocked("drift"), None]) as change:
            self.assertRaises(rt.Blocked, rt.apply_rows, rows, {}, True)
            self.assertEqual(change.call_count, 2)

    def test_bound_probe_includes_regional_app_and_unavailable_app(self):
        raw = ("___PROPS___\nro.build.version.sdk=34\nro.product.brand=vivo\n"
               "___PKGS_U0___\npackage:org.example.localbank uid:10043\n")
        def run(serial, *args, **kwargs):
            if args[0] == "devices":
                return 0, "List of devices attached\nTEST device\n", ""
            script = args[-1]
            if "___PROPS___" in script:
                return 0, raw, ""
            if "___GEARHEAD_FLAGS___" in script:
                return 0, ("___PERM_org.example.localbank___\n  User 0: installed=true stopped=false\n"
                           "    android.permission.POST_NOTIFICATIONS: granted=true\n"), ""
            if "cmd netpolicy" in script:
                return 0, self.net, ""
            return 0, "", ""
        with patch.object(probe, "_run_adb", side_effect=run), patch.object(probe.shutil, "which", return_value="adb"):
            phone = probe.collect_live_probe(None, True, [OTHER, "com.example.absent"])
        self.assertEqual(phone["notifications"]["unavailable"], ["com.example.absent"])
        app = phone["notifications"]["apps"][OTHER]
        self.assertTrue(app["permission"])
        self.assertTrue(app["data_denied"])
        self.assertFalse(app["stopped"])
        self.assertNotIn(OTHER, fixture.sanitize_snapshot.sanitize_content(json.dumps(phone), redact_serial=True))

    def test_manual_screen_and_privacy(self):
        command = [sys.executable, "-B", guide.__file__, "--family", "xiaomi_hyperos", "--app", ZALO,
                   "--symptom", "delay", "--labels", "Sin restricciones", "private_example"]
        result = subprocess.run(command, text=True, encoding="utf-8", capture_output=True, check=True)
        self.assertNotIn("private_example", result.stdout)
        self.assertEqual(json.loads(result.stdout)["steps"][0]["label"], "Sin restricciones")
        result = subprocess.run(command + ["--screen"], text=True, encoding="utf-8", capture_output=True)
        self.assertNotEqual(result.returncode, 0)

    def test_global_and_local_previews(self):
        phone = fixture.make_originos_probe_fixture()
        cats = phone["installed_categories"]
        cats["messaging_core"] = [ZALO, "com.facebook.orca", "com.whatsapp"]
        cats["banking_and_payments"] = [f"org.bank.a{i}" for i in range(22)]
        phone["notifications"] = diag.analyze(self.net, self.targets, self.sections, set(), {}, 34)
        gen = fixture.generate_plan
        plan = gen.build_plan(phone, mode="notifications", custom_keep=[OTHER])
        for app in cats["messaging_core"] + [OTHER]:
            self.assertIn(app, plan["core_whitelist"])
        self.assertIn(OTHER, plan["notify_checks"])
        plan = gen.build_plan(phone, only_apps=[OTHER], lang="vi", symptom="bank")
        self.assertIn("báo biến động", gen.render_summary_md(plan))
        self.assertEqual({r["key"].split()[0] for r in rt.actions(plan)}, {OTHER})


class Timing(unittest.TestCase):
    @AWK
    @patch.object(trials.time, "sleep")
    @patch.object(trials.time, "monotonic", side_effect=[0, 1, 6])
    def test_only_current_owner_post(self, clock, sleep):
        def read(command):
            if command.startswith("date"):
                return "1700000000100"
            return run_filter(command, """ Notification List:
 NotificationRecord(0x01: pkg=com.zing.zalo user=UserHandle{999} id=1 tag=secret)
     mUpdateTimeMs=1700000000200
 NotificationRecord(0x02: pkg=com.zing.zalo.fake user=UserHandle{0} id=2 tag=secret)
     mUpdateTimeMs=1700000000300
 NotificationRecord(0x03: pkg=com.zing.zalo user=UserHandle{0} id=3 tag=secret)
     mUpdateTimeMs=1700000000050
 NotificationRecord(0x04: pkg=com.zing.zalo user=UserHandle{0} id=4 tag=secret)
     mUpdateTimeMs=1700000000400

 Enqueued Notification List:
 NotificationRecord(0x05: pkg=com.zing.zalo user=UserHandle{0} id=5 tag=secret)
     mUpdateTimeMs=1700000000500
""")
        self.assertEqual(trials.watch(read, ZALO, 5), [datetime.datetime.fromtimestamp(
            1700000000.4, datetime.timezone.utc).isoformat()])

    def test_watch_keeps_all_candidates(self):
        with patch.object(trials.time, "sleep"), patch.object(trials.time, "monotonic", side_effect=[0, 1, 2, 4]):
            raw = iter(["1700000000000", "1700000000300", "1700000000400\n1700000000300"])
            self.assertEqual(len(trials.watch(lambda _: next(raw), ZALO, 3)), 2)

    def test_cli_lifecycle(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "metrics.json"
            def cli(action, *options, valid=True):
                args = [sys.executable, "-B", trials.__file__, action, "--file", str(path), *options]
                result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8")
                self.assertEqual(result.returncode == 0, valid, result.stderr)
                return json.loads(result.stdout)["results"] if result.stdout else []
            create = ("--model", "phone", "--build", "a")
            cli("init", *create)
            cli("init", *create, valid=False)
            base = ("--app", ZALO, "--network", "wifi", "--state", "locked", "--window", "60")
            msg = (*base, "--event", "message")
            cli("record", *msg, "--phase", "before", "--outcome", "missed")
            cli("record", *msg, "--phase", "before", "--outcome", "after-open", "--delay", "50")
            cli("record", *msg, "--phase", "after", "--outcome", "received", "--delay", "2")
            post = (*msg, "--phase", "after", "--outcome", "received", "--source", "android",
                    "--sent", "2026-01-01T12:00:01+07:00", "--posted", "2026-01-01T05:00:03Z")
            cli("record", *post, valid=False)
            cli("record", *post, "--confirm-match")
            cli("record", *base, "--phase", "after", "--event", "call", "--outcome", "received",
                "--delay", "1", "--ring", "yes", "--buttons", "no", "--answered", "no")
            for delay in ("NaN", "inf", "-1", "61"):
                cli("record", *msg, "--phase", "after", "--outcome", "received", "--delay", delay, valid=False)
            cli("record", "--app", OTHER, "--network", "mobile", "--state", "overnight",
                "--window", "600", "--event", "bank", "--phase", "before", "--outcome", "received")
            seen, android, call, bank = cli("summary")
            self.assertEqual(bank["before"]["direct"], 1)
            self.assertEqual(bank["before"]["timed_direct"], 0)
            self.assertIsNone(bank["before"]["median_seconds"])
            self.assertEqual(seen["before"]["missed"], 1)
            self.assertEqual(seen["before"]["after_open"], 1)
            self.assertIsNone(seen["direct_median_change_seconds"])
            self.assertEqual(seen["direct_rate_change"], 1)
            self.assertIsNone(android["direct_median_change_seconds"])
            self.assertEqual(android["after"]["median_seconds"], 2)
            self.assertEqual(call["after"]["ring"], 1)
            self.assertEqual(call["after"]["buttons"], 0)
            self.assertNotIn("05:00:03", path.read_text())
