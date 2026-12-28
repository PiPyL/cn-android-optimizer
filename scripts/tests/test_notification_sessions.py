"""Exercise exact notification bundles against the stateful offline ADB fixture."""

import copy
import json
from pathlib import Path
import shlex
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import test_optimizer as fixture


ZALO = "com.zing.zalo"
MB = "com.mbmobile"
MESSENGER = "com.facebook.orca"
WHATSAPP = "com.whatsapp"
TARGETS = (ZALO, MB, MESSENGER)
NOTIFY = "android.permission.POST_NOTIFICATIONS"
OPS = ("RUN_IN_BACKGROUND", "RUN_ANY_IN_BACKGROUND", "WAKE_LOCK")


class NotificationSessionTests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)

    def prepare(self, name, *, permission=True, bad_build=False, appops_output=None, reject_appop=None):
        work = self.root / name
        work.mkdir()
        probe = fixture.make_originos_probe_fixture()
        probe["installed_categories"]["messaging_core"].append(ZALO)
        probe["installed_categories"]["banking_and_payments"].append(MB)
        probe["notification_permissions_user0"] = {
            pkg: permission if pkg == MB else True for pkg in (*TARGETS, WHATSAPP)
        }
        for pkg, granted in probe["notification_permissions_user0"].items():
            probe["permissions_user0"][pkg] = {NOTIFY: granted}
        for pkg in TARGETS:
            probe["appops_user0"][pkg] = dict.fromkeys(OPS, "ignore")
            probe["standby_buckets"][pkg] = 30
        if appops_output is not None:
            del probe["appops_user0"][MB][OPS[0]]

        harness = fixture.TestStatefulFakeAdbIntegration()
        self.initial = copy.deepcopy(harness._initial_device_state(probe))
        if bad_build:
            self.initial["device"]["build_display"] += "-different"
        src = work / "probe.json"
        self.bundle = work / "session"
        src.write_text(json.dumps(probe), encoding="utf-8")
        self.assertEqual(fixture.generate_plan.main([
            "--probe", str(src), "--only-apps", ",".join(TARGETS), "--out-dir", str(self.bundle),
        ]), 0)

        script = fixture.FAKE_ADB_SCRIPT
        if reject_appop is not None:
            match = '        st["appops"].setdefault(pkg, {})[op] = mode'
            self.assertIn(match, script)
            script = script.replace(match, (
                f"        if (pkg, op, mode) == {(MB, reject_appop, 'allow')!r}:\n"
                '            sys.stderr.write("Error: AppOps write rejected\\n")\n'
                "            return 1\n"
                + match
            ), 1)
        if appops_output is not None:
            match = '            mode = st["appops"].get(pkg, {}).get(op, "default")'
            self.assertIn(match, script)
            script = script.replace(match, (
                f"            if (pkg, op) == {(MB, OPS[0])!r} and op not in st['appops'][pkg]:\n"
                f"                emit({appops_output!r})\n"
                "                return 0\n"
                + match
            ), 1)
        with patch.object(fixture, "FAKE_ADB_SCRIPT", script):
            self.env, self.state_path, self.adb_log = harness._setup_fake_adb(work, self.initial)

    def run_session(self, action):
        return subprocess.run(
            [sys.executable, "-B", str(self.bundle / "run_plan.py"), action],
            env=self.env, capture_output=True, text=True, timeout=60,
        )

    def state(self):
        return json.loads(self.state_path.read_text(encoding="utf-8"))

    def commands(self):
        logged = [json.loads(line) for line in self.adb_log.read_text(encoding="utf-8").splitlines()]
        return [shlex.split(" ".join(cmd[1:])) for cmd in logged if cmd[0] == "shell"]

    def assert_adjusted(self, *packages):
        live = self.state()
        for pkg in packages:
            self.assertEqual(live["appops"][pkg], dict.fromkeys(OPS, "allow"))
            self.assertEqual(live["buckets"][pkg], "active")
            self.assertIn(pkg, live["whitelist"])

    def assert_untouched(self, pkg):
        live = self.state()
        for group in ("appops", "buckets", "permissions"):
            self.assertEqual(live[group][pkg], self.initial[group][pkg])
        self.assertEqual(pkg in live["whitelist"], pkg in self.initial["whitelist"])
        for cmd in self.commands():
            commands_that_change_pkg = (
                cmd[:2] in (["appops", "set"], ["am", "set-standby-bucket"], ["pm", "grant"], ["pm", "revoke"])
                and pkg in cmd
            ) or cmd[-1] in ("+" + pkg, "-" + pkg)
            self.assertFalse(commands_that_change_pkg, cmd)

    def assert_partial(self):
        applied = self.run_session("apply")
        self.assertNotEqual(applied.returncode, 0, applied.stdout + applied.stderr)
        self.assertNotIn("[EVIDENCE]", applied.stdout + applied.stderr)
        adjusted = self.state()
        verified = self.run_session("verify")
        self.assertNotEqual(verified.returncode, 0, verified.stdout + verified.stderr)
        self.assertNotIn("[EVIDENCE]", verified.stdout + verified.stderr)
        self.assertEqual(self.state(), adjusted)

    def assert_restored(self):
        result = self.run_session("rollback")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(self.state(), self.initial)

    def test_notification_denied_keeps_mb_untouched_and_rolls_back_other_apps(self):
        self.prepare("denied", permission=False)
        self.assert_partial()
        self.assert_untouched(MB)
        self.assert_untouched(WHATSAPP)
        self.assert_adjusted(ZALO, MESSENGER)
        self.assert_restored()

    def test_rejected_appops_write_continues_to_messenger_and_retains_rollback(self):
        self.prepare("rejected", reject_appop=OPS[1])
        self.assert_partial()
        commands = self.commands()
        first_change = ["appops", "set", "--user", "0", MB, OPS[0], "allow"]
        failed_change = ["appops", "set", "--user", "0", MB, OPS[1], "allow"]
        next_change = ["appops", "set", "--user", "0", MESSENGER, OPS[0], "allow"]
        for command in (first_change, failed_change, next_change):
            self.assertIn(command, commands)
        self.assertLess(commands.index(first_change), commands.index(failed_change))
        self.assertLess(commands.index(failed_change), commands.index(next_change))
        self.assert_untouched(WHATSAPP)
        self.assert_adjusted(ZALO, MESSENGER)
        self.assert_restored()

    def test_changed_build_prevents_all_device_writes(self):
        self.prepare("changed-build", bad_build=True)
        result = self.run_session("apply")
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(self.state(), self.initial)
        for cmd in self.commands():
            self.assertIn(cmd, (["getprop", "ro.product.model"], ["getprop", "ro.build.display.id"],
                                ["am", "get-current-user"], ["id", "-u"]))

    def test_default_allow_is_accepted_without_an_appops_write(self):
        self.prepare("default-allow", appops_output="No operations.\nDefault mode: allow\n")
        for action in ("apply", "verify"):
            result = self.run_session(action)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertFalse(any(cmd[:2] == ["appops", "set"] and MB in cmd and OPS[0] in cmd
                             for cmd in self.commands()))
        self.assert_adjusted(ZALO, MESSENGER)
        self.assertEqual(self.state()["appops"][MB], dict.fromkeys(OPS[1:], "allow"))
        self.assert_restored()

    def test_unknown_and_uid_appops_modes_leave_affected_app_untouched(self):
        scenarios = {
            "unknown-mode": "No operations.\nDefault mode: restricted\n",
            "uid-mode": "Uid mode: RUN_IN_BACKGROUND: ignore\nRUN_IN_BACKGROUND: allow\n",
        }
        for name, appops_output in scenarios.items():
            with self.subTest(name=name):
                self.prepare(name, appops_output=appops_output)
                self.assert_partial()
                self.assert_untouched(MB)
                self.assert_adjusted(ZALO, MESSENGER)
                self.assert_restored()
