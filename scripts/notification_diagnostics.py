"""Reduce notification settings on the phone. Never request unredacted notifications."""
import re
import shlex
import subprocess

from plan_runtime import Blocked, appop_mode

# Only numeric settings and coarse channel categories can cross the ADB boundary.
CHANNELS = r"""
BEGIN { n=split(targets, a, " "); for (i=1;i<=n;i++) wanted[a[i]]=i }
$1=="AppSettings:" {
    app=wanted[$2 $3]
    if (app) {
        level=($0 ~ / importance=(NONE|0)( |$)/ ? "off" : ($0 ~ / importance=(DEFAULT|HIGH|LOW|MIN|MAX|[1-5])( |$)/ ? "on" : "?"))
        print "APP",app,level
    }
    next
}
app && $1 ~ /^NotificationChannel\{mId=/ {
    if ($0 ~ /mDeleted=true/ || $0 !~ /mDeleted=false/ || $0 !~ /mImportance=[0-5],/) next
    row=$0
    sub(/^.*mImportance=/,"",row)
    key=tolower($0)
    sub(/, mDescription=.*/,"",key)
    kind=(key ~ /(^|[^a-z])(calls?|incomingcall|incomingcalls|voip|ringtone|cuộc gọi|通话|来电|llamadas?|chamadas?|appel|anrufe?|звонки)([^a-z]|$)/ ? "call" : "other")
    sound=($0 ~ /mSound=null,/ ? "silent" : "unknown")
    print "CHANNEL",app,kind,substr(row,1,1),sound
    next
}
{app=0}
"""


def commands(targets, sdk):
    ordered = " ".join(f"{name}({uid})" for name, uid in targets.items())
    lines = [
        'echo "ZEN $(settings get global zen_mode 2>/dev/null)"',
        'echo "SAVER $(settings get global low_power 2>/dev/null)"',
        'echo "LOCK $(settings get --user 0 secure lock_screen_show_notifications 2>/dev/null)"',
        "cmd netpolicy get restrict-background 2>/dev/null",
        "cmd netpolicy list restrict-background-whitelist 2>/dev/null",
        "cmd netpolicy list restrict-background-blacklist 2>/dev/null",
        "dumpsys notification 2>/dev/null | awk -v targets=" + shlex.quote(ordered) + " " + shlex.quote(CHANNELS),
    ]
    if sdk >= 34:
        for index, pkg in enumerate(targets, 1):
            lines.append(f'echo "FSI {index} $(appops get --user 0 {shlex.quote(pkg)} USE_FULL_SCREEN_INTENT 2>/dev/null)"')
    return "\n".join(lines)


def _policy(raw, name):
    match = re.search(r"(?m)^Restrict background " + name + r"listed UIDs:[ \t]*(none|\d+(?:[ \t]+\d+)*)[ \t]*$", raw)
    if match:
        return set(map(int, re.findall(r"\d+", match[1])))
    return None


def _flag(raw, pattern, enabled="1"):
    match = re.search("(?m)^" + pattern + "$", raw)
    return (match[1] in enabled) if match else None


def analyze(raw, targets, sections, disabled, perms, sdk):
    allowed, denied = _policy(raw, "white"), _policy(raw, "black")
    common = {
        "data_saver": _flag(raw, r"Restrict background status: (enabled|disabled)", {"enabled"}),
        "battery_saver": _flag(raw, r"SAVER ([01])"),
        "dnd": _flag(raw, r"ZEN ([0123])", "123"),
        "lock_screen": _flag(raw, r"LOCK ([01])"),
    }
    apps = {}
    for index, (pkg, uid) in enumerate(targets.items(), 1):
        header = re.search(r"(?m)^[ \t]*User 0:([^\n]*)", sections.get("PERM_" + pkg, ""))
        line = header[1] if header else ""
        state = {key: _flag(line, rf".*\b{key}=(true|false)\b.*", {"true"})
                 for key in ("stopped", "suspended", "hidden")}
        if pkg in disabled or re.search(r"\benabled=[234]\b", line):
            state["disabled"] = True
        else:
            state["disabled"] = False if re.search(r"\benabled=[01]\b", line) else None
        mode = None
        match = re.search(rf"(?m)^FSI {index} ([^\n]+(?:\nDefault mode: \w+)?)$", raw)
        if match:
            try:
                mode = appop_mode(match[1], "USE_FULL_SCREEN_INTENT")
            except Blocked:
                pass
        status = _flag(raw, rf"APP {index} (on|off)", {"on"})
        channels = re.findall(rf"(?m)^CHANNEL {index} (call|other) ([0-5]) (silent|unknown)$", raw)
        group = dict(total=len(channels), blocked=0, quiet=0, calls=0, calls_blocked=0, calls_quiet=0)
        for kind, level, sound in channels:
            importance = int(level)
            blocked = importance == 0
            quiet = not blocked and (importance < 3 or sound == "silent")
            group["blocked"] += blocked
            group["quiet"] += quiet
            if kind == "call":
                group["calls"] += 1
                group["calls_blocked"] += blocked
                group["calls_quiet"] += quiet
        apps[pkg] = {
            **state,
            "permission": perms.get(pkg) if sdk >= 33 else None,
            "notifications_enabled": status,
            "channels": group if channels else None,
            "full_screen_op": mode,
            "data_exempt": uid in allowed if uid and allowed is not None else None,
            "data_denied": uid in denied if uid and denied is not None else None,
        }
    return {"system": common, "apps": apps}


def collect(run, serial, names, uid_map, sections, disabled, perms, sdk):
    uids = {pkg: uid for uid, packages in uid_map.items() for pkg in packages}
    targets = {pkg: uids.get(pkg) for pkg in names}
    raw = ""
    diagnostic_error = ""
    if targets:
        try:
            code, output, _ = run(serial, "shell", commands(targets, sdk), timeout=35)
            if code == 0:
                raw = output
            else:
                diagnostic_error = f"adb_exit_{code}"
        except subprocess.TimeoutExpired:
            diagnostic_error = "timed_out"
        except OSError:
            diagnostic_error = "adb_os_error"
    result = analyze(raw, targets, sections, disabled, perms, sdk)
    if diagnostic_error:
        result["diagnostic_error"] = diagnostic_error
    return result
