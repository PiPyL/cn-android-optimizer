#!/usr/bin/env python3
"""Standalone runner copied into each bundle. No dependency on the skill after generation."""
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
JOURNAL = ROOT / "journal.json"
USER = ("--user", "0")
BUCKETS = {"active": "10", "working_set": "20", "frequent": "30", "rare": "40", "restricted": "45"}
OPS = ("RUN_IN_BACKGROUND", "RUN_ANY_IN_BACKGROUND", "WAKE_LOCK")
PLAY = "com.android.vending"
ROLE = "android.app.role.ASSISTANT"
NOTIFY = "android.permission.POST_NOTIFICATIONS"
ERROR = re.compile(r"(?im)^\s*(?:error\b|failure\b|exception\b|permission deni|securityexception|unknown (?:option|command)|java\.\w+\.\w*Exception|can't find service|invalid argument)")
PKG = r"[A-Za-z]\w*(?:\.[A-Za-z]\w*)+"


def actions(plan):
    """Single source for the preview and both entry points."""
    items = {}

    def add(kind, key, value, expected=None):
        row = {"kind": kind, "key": key, "value": value, "expected": expected}
        prev = items.get((kind, key))
        if prev:
            if prev["value"] != value or (expected is not None and prev["expected"] not in (None, expected)):
                raise ValueError("Conflicting targets for " + key)
            row["expected"] = expected if expected is not None else prev["expected"]
        items[kind, key] = row

    voice = plan["voice"]
    if voice["role_assistant"]:
        add("role", "ASSISTANT", voice["role_assistant"])
        for key in ("assistant", "voice_interaction_service"):
            add("setting", "secure." + key, voice["assistant_component"])
    if voice["recognition_component"]:
        add("setting", "secure.voice_recognition_service", voice["recognition_component"])
    for group in ("battery_settings", "gps_settings", "oem_settings", "extra_settings"):
        for ns, key, new, old in plan[group]:
            add("setting", ns + "." + key, new, old)
    for grants in (
        voice["grants"],
        plan["gps_grants"],
        plan["locale_grants"],
        plan["extra_grants"],
        plan.get("ime_grants", {}),
    ):
        for pkg, perms in grants.items():
            for perm in perms:
                add("perm", pkg + " " + perm, True, plan["expected_perms"].get(pkg + " " + perm))
    for pkg in dict.fromkeys(list(plan["core_whitelist"]) + list(plan.get("ime_packages", []))):
        for op in OPS:
            add("appops", pkg + " " + op, "allow")
        add("bucket", pkg, "10")
        add("idle", pkg, True)
    for pkg in plan["trim_whitelist"]:
        add("idle", pkg, False)
    for group, target in (("rare_buckets", "40"), ("frequent_buckets", "30")):
        for pkg in plan[group]:
            add("bucket", pkg, target)
    for pkg, op, new, old in plan["extra_appops"]:
        add("appops", pkg + " " + op, new, old)
    for pkg, new, old in plan["extra_buckets"]:
        add("bucket", pkg, BUCKETS[new], BUCKETS[old])
    for pkg, action, old in plan["extra_deviceidle"]:
        add("idle", pkg, action == "add", old)
    if plan["play_links"]["enabled"]:
        for pkg in plan["play_links"]["disable_stores"]:
            add("links", pkg, "false")
        add("links", PLAY, "true")
    for pkg in plan["debloat_packages"]:
        if any(row["key"].split()[0] == pkg for row in items.values()):
            raise ValueError("Cannot tune and remove " + pkg)
        add("installed", pkg, False)
    # Set active before exemption. Restore exemption before restoring the bucket.
    return sorted(items.values(), key=lambda r: {"idle": 2, "installed": 3}.get(r["kind"], 1))


class Blocked(RuntimeError):
    pass


def require(cond, message):
    if not cond:
        raise Blocked(message)


def adb(*args):
    try:
        result = subprocess.run([shutil.which("adb") or "adb", *args], capture_output=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired) as e:
        raise Blocked("ADB unavailable or timed out") from e
    out = result.stdout.decode("utf-8", errors="replace").replace("\r", "")
    err = result.stderr.decode("utf-8", errors="replace").replace("\r", "")
    if result.returncode == 0:
        err = "\n".join(ln for ln in err.splitlines() if not ln.strip().startswith("* daemon "))
        if "* daemon " in out:
            trailing = "\n" if out.endswith("\n") else ""
            out = "\n".join(ln for ln in out.splitlines() if not ln.strip().startswith("* daemon ")) + trailing
    require(not result.returncode and not ERROR.search(out + "\n" + err)
            and not err.strip(), "ADB rejected command or returned an error")
    return out


def shell(*args):
    return adb("-s", SERIAL, "shell", shlex.join(args))


HW_SERIAL_RE = re.compile(r"^[A-Za-z0-9._-]{4,64}$")
HW_SERIAL_PLACEHOLDERS = {
    "unknown",
    "null",
    "none",
    "default",
    "0123456789abcdef",
    "1234567890abcdef",
    "0123456789",
}
IP_PORT_RE = re.compile(r":\d{1,5}$")


def _valid_hw(value):
    val = (value or "").strip()
    low = val.lower()
    return val if val and HW_SERIAL_RE.fullmatch(val) and low not in HW_SERIAL_PLACEHOLDERS and len(set(low)) > 1 else ""


def _is_ip_port(transport):
    text = (transport or "").strip()
    return not text.lower().startswith("usb:") and bool(IP_PORT_RE.search(text))


def _is_wireless(transport):
    low = (transport or "").strip().lower()
    return _is_ip_port(transport) or "._adb-tls-connect._tcp" in low or "._adb._tcp" in low


def _hw_serial_for(transport):
    for prop in ("ro.serialno", "ro.boot.serialno"):
        try:
            val = _valid_hw(adb("-s", transport, "shell", shlex.join(["getprop", prop])))
        except Blocked:
            continue
        if val:
            return val
    return ""


def _attached_devices():
    out = adb("devices")
    devices = []
    after_header = False
    for raw_line in out.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("*"):
            continue
        if line.lower().startswith("list of devices attached"):
            after_header = True
            continue
        if not after_header:
            continue
        parts = line.split()
        if len(parts) >= 2:
            devices.append((parts[0], parts[1]))
    return devices


def bind(serial):
    binding = PLAN["binding"]
    require(isinstance(binding, dict) and isinstance(binding.get("salt"), str) and binding["salt"]
            and isinstance(binding.get("digest"), str) and binding["digest"],
            "Unknown device binding. Probe again.")
    if "source" in binding:
        source = binding["source"]
        require(isinstance(source, str) and source in {"transport", "ro.serialno"},
                "Unknown device binding. Probe again.")
    else:
        source = "transport"
    hw = ""
    try:
        selected = adb(*(["-s", serial] if serial else []), "get-serialno").strip()
    except Blocked as exc:
        if serial is not None or source != "ro.serialno" or "ADB unavailable or timed out" in str(exc):
            raise
        devices = _attached_devices()
        if not devices:
            raise Blocked("No ADB device attached.") from exc
        if len(devices) == 1:
            ser, st = devices[0]
            require(st == "device", f"Device not ready ({st}).")
            selected = ser
        else:
            require(all(st == "device" for _, st in devices)
                    and any(_is_wireless(s) for s, _ in devices),
                    "Multiple devices attached. Specify SERIAL.")
            hws = [_hw_serial_for(s) for s, _ in devices]
            require(all(hws) and len(set(hws)) == 1, "Multiple devices attached. Specify SERIAL.")
            usb = [s for s, _ in devices if not _is_wireless(s)]
            ip_port = [s for s, _ in devices if _is_ip_port(s)]
            selected = usb[0] if usb else (ip_port[0] if ip_port else devices[0][0])
            hw = hws[0]
    else:
        require(selected and selected != "unknown" and (not serial or serial == selected),
                "Unknown device binding. Probe again.")
    if source == "ro.serialno":
        identity = hw or _hw_serial_for(selected)
        require(identity, "Unknown device binding. Probe again.")
    else:
        identity = selected
    payload = json.dumps([binding["salt"], identity], separators=(",", ":")).encode()
    require(hashlib.sha256(payload).hexdigest() == binding["digest"], "Different device. Probe again.")
    return selected


def guard():
    for prop, expected in (("ro.product.model", PLAN["model"]), ("ro.build.display.id", PLAN["build"])):
        require(expected and shell("getprop", prop).strip() == expected, "Model/build changed. Probe again.")
    require(shell("am", "get-current-user").strip() == "0", "Current profile is not user 0")
    require(shell("id", "-u").strip() == "2000", "Requires normal ADB shell UID")


def guard_ota_drift():
    require(PLAN.get("model") and shell("getprop", "ro.product.model").strip() == PLAN["model"],
            "Different model. Probe again.")
    require(shell("am", "get-current-user").strip() == "0", "Current profile is not user 0")
    require(shell("id", "-u").strip() == "2000", "Requires normal ADB shell UID")
    current_build = shell("getprop", "ro.build.display.id").strip()
    require(current_build, "Unknown build. Probe again.")
    return current_build


def packages(system=False):
    lines = shell("pm", "list", "packages", *(["-s"] if system else []), *USER).splitlines()
    require(lines and all(re.fullmatch(r"package:[\w.]+", line) for line in lines),
            "Unreadable package inventory")
    return {line[8:] for line in lines}


def holder(role):
    value = shell("cmd", "role", "get-role-holders", *USER, "android.app.role." + role)
    require(value and (not value.strip() or re.fullmatch(PKG, value.strip())), "Unknown role " + role)
    return value.strip()


def check_removal(pkg):
    require(pkg in packages(system=True), "Not a system package")
    paths = shell("pm", "path", *USER, pkg).splitlines()
    require(paths and all(re.fullmatch(r"package:/(?:product|system|system_ext|vendor|odm)/.+\.apk", p)
                          for p in paths), "No persistent system APK")
    for role in ("BROWSER", "HOME", "ASSISTANT", "DIALER", "SMS", "WALLET"):
        require(holder(role) != pkg, "Active role " + role)
    ime = shell("settings", "get", *USER, "secure", "default_input_method").strip()
    require(ime and ime.split("/")[0] != pkg, "Active or unknown input method")


def permission(pkg, perm):
    raw = shell("dumpsys", "package", pkg).split("Hidden system packages:")[0]
    if perm == "android.permission.CHANGE_CONFIGURATION":
        raw = re.split(r"(?m)^\s*User \d+:", raw)[0]
    else:
        section = re.split(r"(?m)^[ \t]*User 0:[^\n]*", raw, maxsplit=1)
        require(len(section) == 2, "Missing user 0 permissions")
        raw = re.split(r"(?m)^\s*(?:User \d+:|Package \[)", section[1])[0]
    states = re.findall(r"(?m)^\s*" + re.escape(perm) + r":\s*granted=(true|false)\b", raw)
    require(len(states) == 1, "Unknown permission " + pkg + " " + perm)
    return states[0] == "true"


def setting_args(action, key):
    ns, name = key.split(".", 1)
    return ["settings", action, *(() if ns == "global" else USER), ns, name]


def appop_mode(raw, op):
    """Keep unset defaults restorable. An inherited allow needs no override."""
    inherited = re.fullmatch(r"No operations\.?(?:\s+Default mode:\s*(allow|default))?",
                             raw.strip(), re.I)
    if inherited:
        return "allow" if (inherited[1] or "").lower() == "allow" else "default"
    explicit = re.fullmatch(re.escape(op) + r":\s*(allow|ignore|deny|default|foreground)(?:;[^\n]*)?",
                            raw.strip())
    require(explicit, "Unknown or ambiguous AppOps " + op)
    return explicit[1]


def read(row):
    kind, key = row["kind"], row["key"]
    if kind == "setting":
        raw = shell(*setting_args("get", key))
        require(raw and len(raw.splitlines()) == 1 and re.fullmatch(r"[\w.$/,:+-]*", raw.rstrip("\n")),
                "Unknown setting " + key)
        return raw.rstrip("\n")
    if kind == "role":
        return holder("ASSISTANT")
    if kind == "perm":
        return permission(*key.split())
    if kind == "appops":
        pkg, op = key.split()
        raw = shell("appops", "get", *USER, pkg, op)
        return appop_mode(raw, op)
    if kind == "bucket":
        value = shell("am", "get-standby-bucket", *USER, key).strip()
        require(value in ("5", *BUCKETS.values()), "Unknown bucket " + key)
        return value
    if kind == "idle":
        lines = shell("dumpsys", "deviceidle", "whitelist").splitlines()
        require(lines and all(re.fullmatch(r"(?:system(?:-excidle)?|user),[\w.]+,\d+", x) for x in lines),
                "Unreadable Doze list")
        return any(x.startswith("user," + key + ",") for x in lines)
    if kind == "links":
        raw = shell("pm", "get-app-links", *USER, key)
        section = re.split(r"(?m)^\s*User 0:", raw, maxsplit=1)
        require(len(section) == 2, "Missing user 0 links")
        values = re.findall(r"Verification link handling allowed:\s*(true|false)\b",
                            re.split(r"(?m)^\s*User \d+:", section[1])[0])
        require(len(values) == 1, "Unknown link handling " + key)
        return values[0]
    if kind == "installed":
        return key in packages()
    raise Blocked("Unknown operation")


def write(row, value, undo=False):
    kind, key = row["kind"], row["key"]
    if kind == "setting":
        if not undo and key == "secure.voice_recognition_service" and PLAN["voice"]["restart_tts_before_setting"]:
            shell("am", "force-stop", *USER, "com.google.android.tts")
        if value == "null":
            shell(*setting_args("delete", key))
        else:
            shell(*setting_args("put", key), value)
    elif kind == "role":
        shell("cmd", "role", "add-role-holder" if value else "remove-role-holder", *USER, ROLE, value or row["value"])
    elif kind == "perm":
        shell("pm", "grant" if value else "revoke", *USER, *key.split())
    elif kind == "appops":
        shell("appops", "set", *USER, *key.split(), value)
    elif kind == "bucket":
        shell("am", "set-standby-bucket", *USER, key, next(k for k, v in BUCKETS.items() if v == value))
    elif kind == "idle":
        shell("dumpsys", "deviceidle", "whitelist", ("+" if value else "-") + key)
    elif kind == "links":
        shell("pm", "set-app-links-allowed", *USER, "--package", key, value)
    elif kind == "installed":
        if value:
            shell("cmd", "package", "install-existing", *USER, key)
        else:
            check_removal(key)
            require(shell("pm", "uninstall", "-k", *USER, key).strip() == "Success", "Removal not confirmed")
    else:
        raise Blocked("Unknown operation")


def save(state):
    temp = JOURNAL.with_suffix(".tmp")
    with temp.open("w", encoding="utf8") as f:
        json.dump(state, f, indent=2)
        f.flush()
        os.fsync(f.fileno())
    temp.replace(JOURNAL)


def matches(row, actual):
    if row["kind"] == "bucket" and row["value"] == "10" and actual == "5":
        return True
    return actual == row["value"]


def describe(row, result):
    kind, key = row["kind"], row["key"]
    if kind == "perm" and result:
        return "perm " + key
    if kind == "installed" and not result:
        return ("debloated " if row["old"] else "already absent ") + key
    if kind == "idle":
        return ("whitelist " if result else "trimmed ") + key
    return ("" if kind == "setting" else kind + " ") + key + " = " + str(result)


def log(line):
    print(line, flush=True)
    with LOG.open("a", encoding="utf8") as f:
        f.write(line + "\n")


def notify_checks(rows):
    targets = {r["key"] for r in rows if r["kind"] == "idle"}
    return [p for p in PLAN["notify_checks"] if p in targets]


def preflight(rows, installed=None):
    if installed is None:
        installed = packages()
    for row in rows:
        kind, key = row["kind"], row["key"]
        if kind not in {"setting", "role", "installed"}:
            require(key.split()[0] in installed, "Package absent " + key)
        old = read(row)
        row.update(old=old, status="untouched")
        require(row["expected"] is None or row["expected"] == old, "Stale baseline " + key)
        if kind == "installed" and old:
            check_removal(key)
        if kind == "bucket" and row["value"] != "10":
            require(old != "5" and int(old) <= int(row["value"]), "Protected or stricter bucket " + key)
    for pkg in notify_checks(rows):
        if not permission(pkg, NOTIFY):
            require(any(r["key"] == pkg + " " + NOTIFY for r in rows),
                    "POST_NOTIFICATIONS off for " + pkg + ". Check app and call channels first.")


def change(row, state, undo):
    if undo and row["status"] not in {"pending", "changed", "restoring"}:
        return
    old, key = row["old"], row["key"]
    current = read(row)
    if undo:
        if current == old:
            row["status"] = "restored"
            save(state)
            return
        require(current == row["value"], "Changed outside this session " + key)
    elif matches(row, current):
        if current != old:
            row["status"] = "changed"
            save(state)
        return
    else:
        require(current == old, "Changed during preflight " + key)
    row["status"] = "restoring" if undo else "pending"
    save(state)
    target = old if undo else row["value"]
    log("[RESTORE] " + key if undo else "[WRITE] " + key)
    write(row, target, undo)
    result = read(row)
    require(result == target, key + " expected " + str(target) + ", got " + str(result))
    row["status"] = "restored" if undo else "changed"
    save(state)


def verify(rows, undo, shared=True):
    failures = []
    for row in rows:
        try:
            result = read(row)
            require(result == row["old"] if undo else matches(row, result), "unexpected value " + str(result))
            if row["status"] == "untouched" and row["kind"] == "installed":
                log("[SKIP] " + describe(row, result))
            else:
                log(("[RESTORED] " if undo else "[OK] ") + describe(row, result))
        except Blocked as e:
            failures.append(row["key"] + ": " + str(e))
    if not undo:
        for pkg in notify_checks(rows):
            require(permission(pkg, NOTIFY), "Notifications off for " + pkg)
        if shared and PLAN["play_links"]["enabled"]:
            for uri in ("market://details?id=com.whatsapp", "https://play.google.com/store/apps/details?id=com.whatsapp"):
                raw = shell("cmd", "package", "resolve-activity", "--brief", *USER, "-a", "android.intent.action.VIEW", "-d", uri)
                handler = raw.strip().splitlines()[-1] if raw.strip() else "unknown"
                log("[HANDLER] " + uri + " " + handler)
                if not handler.startswith(PLAY + "/"):
                    failures.append("Wrong or unknown handler for " + uri)
            if not failures:
                log("[OK] play_links com.android.vending configured")
        vis = PLAN["voice"]["assistant_component"]
        if shared and vis:
            raw = shell("dumpsys", "voiceinteraction")
            require("mComponent=" + vis in raw, "Voice interaction not confirmed")
            log("[OK] dumpsys voiceinteraction active")
    require(not failures, " | ".join(failures))


def batches(rows):
    """One undo journal. Isolate notification and IME changes, keep shared dependencies together."""
    ime_set = set(PLAN.get("ime_packages", []))
    groups = {pkg: [] for pkg in dict.fromkeys(list(PLAN["core_whitelist"]) + list(PLAN.get("ime_packages", [])))}
    shared = []
    for row in rows:
        pkg, _, detail = row["key"].partition(" ")
        local = (
            row["kind"] in {"bucket", "idle", "appops"}
            or detail == NOTIFY
            or (pkg in ime_set and detail == "android.permission.RECORD_AUDIO")
        )
        (groups[pkg] if local and pkg in groups else shared).append(row)
    yield from groups.items()
    # Shared actions retain their original order, with removals last.
    if shared:
        yield None, shared


def apply_rows(rows, state, undo):
    unresolved = []
    for row in reversed(rows) if undo else rows:
        try:
            change(row, state, undo)
        except Blocked as exc:
            if not undo:
                raise Blocked(row["key"] + ": " + str(exc)) from exc
            guard()
            unresolved.append(row["key"] + ": " + str(exc))
    require(not unresolved, " | ".join(unresolved))


def check_drift(rows, state, current_build, emit=None):
    write_line = emit or log
    old_build = PLAN.get("build") or ""
    build_changed = bool(current_build and old_build and current_build != old_build)
    write_line(
        f"[OTA_DRIFT] old_build={old_build} current_build={current_build} "
        f"build_changed={'yes' if build_changed else 'no'}"
    )
    kept = 0
    reset = 0
    unreadable = 0
    items = []
    for pkg, group in batches(rows):
        app_state = (state.get("apps") or {}).get(pkg) if pkg else None
        if pkg and app_state in {"skipped", "failed", "restored", "restore_failed"}:
            continue
        for row in group:
            if row.get("status") in {"restored", "restoring", "pending"}:
                continue
            kind, key = row["kind"], row["key"]
            try:
                current = read(row)
            except Blocked as exc:
                unreadable += 1
                items.append(
                    {"status": "unreadable", "kind": kind, "key": key,
                     "expected": row["value"], "error": str(exc)}
                )
                write_line(f"[UNREADABLE] {kind} {key}: {exc}")
                continue
            if matches(row, current):
                kept += 1
                items.append(
                    {"status": "kept", "kind": kind, "key": key,
                     "expected": row["value"], "current": current}
                )
                write_line("[KEPT] " + describe(row, current))
            else:
                reset += 1
                items.append(
                    {"status": "reset", "kind": kind, "key": key,
                     "expected": row["value"], "current": current, "original": row.get("old")}
                )
                write_line(
                    f"[RESET_BY_OTA] {kind} {key} expected={row['value']} "
                    f"current={current} before_apply={row.get('old')}"
                )
    write_line(f"=== OTA DRIFT SUMMARY: kept={kept} reset={reset} unreadable={unreadable} ===")
    write_line(
        "[READ_ONLY] Never reuse this bundle for apply or rollback on a new build; "
        "run probe.py and generate a fresh session for any [RESET_BY_OTA] items."
    )
    return {
        "old_build": old_build,
        "current_build": current_build,
        "build_changed": build_changed,
        "kept": kept,
        "reset": reset,
        "unreadable": unreadable,
        "items": items,
    }


def run(action, serial):
    global SERIAL
    SERIAL = bind(serial)
    if action == "drift":
        current_build = guard_ota_drift()
        rows = actions(PLAN)
        require(rows, "No tracked actions in this bundle.")
        require(JOURNAL.is_file(), "Missing journal")
        state = json.loads(JOURNAL.read_text(encoding="utf8"))
        require(state["session"] == PLAN["session"] and len(rows) == len(state["rows"])
                and all(all(actual[k] == v for k, v in expected.items())
                        for expected, actual in zip(rows, state["rows"])), "Journal does not match plan")
        require(state.get("phase") in {"applied", "verified", "partial"},
                "Apply incomplete or already rolled back")
        summary = check_drift(state["rows"], state, current_build)
        require(summary["kept"] + summary["reset"] + summary["unreadable"] > 0,
                "No applied items to check in journal.")
        if summary["reset"] > 0 or summary["unreadable"] > 0:
            raise Blocked(
                f"OTA drift detected: reset={summary['reset']} unreadable={summary['unreadable']}"
            )
        return
    guard()
    rows = actions(PLAN)
    require(rows, "No writable actions. Follow the manual checklist.")
    undo = action == "rollback"
    if action == "apply":
        require(PLAN["readiness"] in {"ready", "check_permission_monitoring"}, "ADB gate blocked. Probe again.")
        installed = packages()
        state = {"session": PLAN["session"], "phase": "applying", "rows": rows, "apps": {}}
        for pkg, group in batches(rows):
            try:
                preflight(group, installed)
            except Blocked as exc:
                if not pkg:
                    raise
                state["apps"][pkg] = "skipped"
                log("[SKIPPED] " + pkg + ": " + str(exc))
        require(any(state["apps"].get(p) != "skipped" for p, _ in batches(rows)),
                "No eligible apps. Review the skipped checks.")
        save(state)
    else:
        require(JOURNAL.is_file(), "Missing journal")
        state = json.loads(JOURNAL.read_text(encoding="utf8"))
        require(state["session"] == PLAN["session"] and len(rows) == len(state["rows"])
                and all(all(actual[k] == v for k, v in expected.items())
                        for expected, actual in zip(rows, state["rows"])), "Journal does not match plan")
        rows = state["rows"]
        if not undo:
            require(state["phase"] in {"applied", "verified", "partial"}, "Apply incomplete or already rolled back")
        state["phase"] = "rolling_back" if undo else "applied"
        save(state)

    failures = []
    groups = list(batches(rows))
    for pkg, group in reversed(groups) if undo else groups:
        previous = state["apps"].get(pkg)
        if previous == "skipped":
            if not undo:
                failures.append(pkg + " skipped")
            continue
        # Device, build, and profile errors must stop all writes.
        guard()
        try:
            if action != "verify":
                apply_rows(group, state, undo)
            verify(group, undo, shared=pkg is None)
            if pkg:
                require(undo or previous != "failed", "Incomplete apply. Review journal.")
                state["apps"][pkg] = "restored" if undo else "verified"
                log("[APP] " + pkg + " " + state["apps"][pkg])
        except Blocked as exc:
            if not pkg and not undo:
                raise
            if pkg and action != "verify":
                state["apps"][pkg] = "restore_failed" if undo else "failed"
            failures.append((pkg or "shared") + ": " + str(exc))
            log("[APP] " + failures[-1])
        save(state)
    guard()
    if failures:
        state["phase"] = "restore_failed" if undo else "partial"
        save(state)
        raise Blocked("Partial result. " + " | ".join(failures))
    state["phase"] = "rolled_back" if undo else "verified"
    save(state)
    if undo:
        restored = [r["key"] for r in rows if r["kind"] == "installed" and r["status"] == "restored"]
        if restored:
            record = {"model": PLAN["model"], "build": PLAN["build"], "restored": restored}
            (ROOT / "recovery.json").write_text(json.dumps(record, indent=2), encoding="utf8")
    log("=== SUMMARY: " + state["phase"] + " (" + str(len(rows)) + " configuration checks) ===")
    if not undo:
        log("[PENDING] Test the actual symptom, then retest after reboot.")
        log("[EVIDENCE] " + PLAN["evidence"])


def main():
    global LOG
    if len(sys.argv) not in (2, 3) or sys.argv[1] not in ("apply", "rollback", "verify", "drift"):
        print("Usage: run_plan.py apply|verify|rollback|drift [SERIAL]")
        return 2
    action = sys.argv[1]
    LOG = ROOT / (action + ".log")
    # OS lock is released on process termination, including an interrupted apply.
    with (ROOT / ".lock").open("a+b") as lock:
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            print("Bundle is busy", file=sys.stderr)
            return 2
        if action == "apply" and (JOURNAL.exists() or LOG.exists()):
            print("Session already used. Keep this folder for rollback.", file=sys.stderr)
            return 2
        try:
            log("[SESSION] " + PLAN["session"] + " " + action)
            run(action, sys.argv[2] if len(sys.argv) == 3 else None)
            return 0
        except (Blocked, ValueError, OSError, KeyError, TypeError, KeyboardInterrupt) as e:
            note = "Keep the journal and inspect before retry." if JOURNAL.exists() else "No changes recorded. Check prerequisites."
            log("[MISMATCH] " + (str(e) or "interrupted").rstrip(".") + ". " + note)
            return 3
