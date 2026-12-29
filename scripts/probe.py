#!/usr/bin/env python3
"""Read-only universal ADB capability probe for Chinese domestic Android phones.

Python 3.9+ standard library only. Supported platforms: macOS, Linux, Windows.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any, Optional

SKILL_ROOT = Path(__file__).resolve().parent.parent
REDZONE_PATH = SKILL_ROOT / "references" / "safety-redzone.json"
OEM_CAP_PATH = SKILL_ROOT / "references" / "oem-capabilities.json"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sanitize_snapshot import sanitize_text  # noqa: E402


import secrets
from device_policy import digest, is_ip_port_transport, is_wireless_transport, rom_version, valid_hw_serial
from plan_runtime import appop_mode, Blocked
import notification_diagnostics


def load_oem_capabilities() -> dict[str, Any]:
    return json.loads(OEM_CAP_PATH.read_text(encoding="utf-8"))


_OEM_CAPS = load_oem_capabilities().get("oems", {})
OEM_PROFILE_MAP = {k: v["profile_doc"] for k, v in _OEM_CAPS.items()}
OEM_STATUS_MAP = {k: v["status"] for k, v in _OEM_CAPS.items()}

VOICE_PERM_TARGETS: dict[str, list[str]] = {
    "com.google.android.googlequicksearchbox": [
        "android.permission.RECORD_AUDIO",
        "android.permission.BLUETOOTH_CONNECT",
        "android.permission.POST_NOTIFICATIONS",
    ],
    "com.google.android.tts": [
        "android.permission.RECORD_AUDIO",
        "android.permission.POST_NOTIFICATIONS",
    ],
    "com.google.android.projection.gearhead": [
        "android.permission.RECORD_AUDIO",
        "android.permission.BLUETOOTH_CONNECT",
        "android.permission.POST_NOTIFICATIONS",
    ],
    "com.google.android.apps.maps": [
        "android.permission.RECORD_AUDIO",
        "android.permission.BLUETOOTH_CONNECT",
    ],
}

PERSONAL_ASSISTANT_PERM_TARGETS: dict[str, list[str]] = {
    "com.google.android.googlequicksearchbox": [
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.READ_CONTACTS",
        "android.permission.CALL_PHONE",
        "android.permission.READ_PHONE_STATE",
    ],
}

EXTRA_CAR_PERM_TARGETS: dict[str, list[str]] = {
    "com.google.android.apps.maps": ["android.permission.ACCESS_BACKGROUND_LOCATION"],
    "com.waze": ["android.permission.ACCESS_BACKGROUND_LOCATION"],
}

GPS_PERM_TARGETS: dict[str, list[str]] = {
    "com.google.android.apps.maps": [
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
    ],
    "com.google.android.gms": [
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_COARSE_LOCATION",
    ],
}

LOCALE_PERM_TARGETS: dict[str, list[str]] = {
    "jp.co.c_miyabi.morelocales": ["android.permission.CHANGE_CONFIGURATION"],
}

STOCK_IME_PREFIXES = (
    "com.android.inputmethod.",
    "com.baidu.input",
    "com.sohu.inputmethod",
    "com.iflytek.inputmethod",
    "com.vivo.ime",
    "com.miui.ime",
    "com.oplus.ime",
    "com.coloros.ime",
    "com.hihonor.ime",
    "com.huawei.ohos.inputmethod",
)

ERROR_VALUE_MARKERS = (
    "Exception",
    "SecurityException",
    "Unknown command",
    "Error:",
    "Permission denial",
    "not found",
)


def load_redzone() -> dict[str, Any]:
    return json.loads(REDZONE_PATH.read_text(encoding="utf-8"))


def _clean_setting_value(val: str) -> str:
    val = val.strip()
    if any(marker in val for marker in ERROR_VALUE_MARKERS):
        return ""
    return val


def detect_os_family(props: dict[str, str], pm_ok: bool = True) -> str:
    """Classify Chinese Android OEM family from device properties."""
    brand = (props.get("ro.product.brand") or "").strip().lower()
    mfg = (props.get("ro.product.manufacturer") or "").strip().lower()
    ohos_api = (props.get("hw_sc.build.os.apiversion") or "").strip()
    ohos_ver = (props.get("ro.build.ohos.version") or "").strip()
    android_sdk = (props.get("ro.build.version.sdk") or "").strip()

    if (ohos_api or ohos_ver) and (not pm_ok or not android_sdk or (ohos_api.isdigit() and int(ohos_api) >= 12)):
        return "huawei_harmonyos_next"
    if (brand == "huawei" or mfg == "huawei") and not pm_ok:
        return "huawei_harmonyos_next"

    signals = " ".join(props.values()).lower()
    if props.get("ro.oxygen.version") or re.search(r"funtouch|oxygen[ _]?os", signals):
        return "generic_aosp"
    if brand in {"vivo", "iqoo"} or mfg == "vivo" or props.get("ro.vivo.os.version"):
        return "vivo_originos"
    if (
        brand in {"oppo", "oneplus", "realme"}
        or mfg in {"oppo", "oneplus", "realme"}
        or props.get("ro.build.version.oplusrom")
        or props.get("ro.build.version.opporom")
    ):
        return "oppo_coloros"
    if (
        brand in {"xiaomi", "redmi", "poco"}
        or mfg == "xiaomi"
        or props.get("ro.miui.ui.version.name")
        or props.get("ro.mi.os.version.name")
    ):
        return "xiaomi_hyperos"
    if brand == "honor" or mfg == "honor" or props.get("ro.build.version.magic"):
        return "honor_magicos"
    return "generic_aosp"


def parse_users(text: str) -> list[dict[str, Any]]:
    users: list[dict[str, Any]] = []
    for line in text.splitlines():
        m = re.search(r"UserInfo\{(\d+):(.*):([0-9a-fA-F]+)\}", line)
        if m:
            users.append(
                {
                    "id": int(m.group(1)),
                    "name": m.group(2).strip(),
                    "running": "running" in line.lower(),
                }
            )
    return users


def parse_query_services(text: str) -> list[str]:
    """Parse `cmd package query-services` output into `pkg/cls` service components.

    Respects ServiceInfo vs ApplicationInfo sections so Application classes are never returned.
    """
    components: list[str] = []
    has_section_headers = ("ServiceInfo:" in text) or ("ApplicationInfo:" in text)
    in_service = not has_section_headers
    cur_name: Optional[str] = None
    cur_pkg: Optional[str] = None

    def flush() -> None:
        nonlocal cur_name, cur_pkg
        if cur_name and cur_pkg:
            comp = f"{cur_pkg}/{cur_name}"
            if comp not in components and (has_section_headers or "Application" not in cur_name):
                components.append(comp)
        cur_name = None
        cur_pkg = None

    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("ServiceInfo:"):
            flush()
            in_service = True
            continue
        if line.startswith("ApplicationInfo:"):
            flush()
            in_service = False
            continue
        if not in_service:
            continue
        if line.startswith("name="):
            if cur_name and cur_pkg:
                flush()
            cur_name = line.split("=", 1)[1].strip()
        elif line.startswith("packageName="):
            cur_pkg = line.split("=", 1)[1].strip()
            if cur_name:
                flush()
    flush()
    return components


def parse_user0_permissions(dumpsys_text: str, wanted: list[str]) -> dict[str, Optional[bool]]:
    """Extract User 0 granted status from the FIRST User 0 block (ignoring Hidden system packages)."""
    result: dict[str, Optional[bool]] = {p: None for p in wanted}
    in_user0 = False
    seen_user0 = False

    for line in dumpsys_text.splitlines():
        stripped = line.strip()
        if stripped.startswith("Hidden system packages:"):
            break
        if re.match(r"^\s+User 0:", line):
            if seen_user0:
                break
            seen_user0 = True
            in_user0 = True
            continue
        if in_user0 and (re.match(r"^\s+User [1-9]\d*:", line) or stripped.startswith("Package [")):
            break
        if not in_user0:
            continue
        for perm in wanted:
            if stripped.startswith(f"{perm}:") and "granted=" in stripped:
                result[perm] = "granted=true" in stripped
    return result


def parse_permission_any_scope(dumpsys_text: str, perm: str) -> Optional[bool]:
    """Extract permission granted status checking User 0 first, then install permissions before Hidden system packages."""
    u0 = parse_user0_permissions(dumpsys_text, [perm]).get(perm)
    if u0 is not None:
        return u0
    for line in dumpsys_text.splitlines():
        stripped = line.strip()
        if stripped.startswith("Hidden system packages:"):
            break
        if stripped.startswith(f"{perm}:") and "granted=" in stripped:
            return "granted=true" in stripped
    return None


TRACKED_APPOPS = ("RUN_IN_BACKGROUND", "RUN_ANY_IN_BACKGROUND", "WAKE_LOCK")


def parse_appops_block(text: str) -> dict[str, dict[str, str]]:
    """Parse per-op `appops get --user 0 <pkg> <OP>` blocks (supporting both `OP: mode` and `Uid mode: mode`)."""
    out: dict[str, dict[str, str]] = {}
    cur_pkg: Optional[str] = None
    for section in re.split(r"(?m)^PKG=", text)[1:]:
        cur_pkg, _, body = section.partition("\n")
        cur_pkg = cur_pkg.strip()
        out[cur_pkg] = {}
        for entry in re.split(r"(?m)^OP=", body)[1:]:
            op, _, raw = entry.partition("\n")
            op = op.strip()
            if op not in TRACKED_APPOPS:
                continue
            # UID-only results are advisory. The runner never changes a shared UID.
            uid = re.fullmatch(r"Uid mode:\s*(allow|ignore|deny|default|foreground)", raw.strip(), re.I)
            try:
                out[cur_pkg][op] = uid[1].lower() if uid else appop_mode(raw, op)
            except Blocked:
                continue

    return out


def parse_single_appop_block(text: str, op_name: str) -> dict[str, str]:
    """Parse per-package `appops get --user 0 <pkg> <OP>` output (read-only diagnostic).

    Handles Android 10-16 multi-line outputs including `Uid mode: <OP>: <mode>`,
    `Uid mode: <mode>`, `<OP>: <mode>; time=...`, and `No operations. / Default mode: <mode>`.
    When both UID and package modes appear, returns the strictest effective restriction.
    """
    rank = {"allow": 0, "default": 1, "foreground": 2, "ignore": 3, "deny": 4}
    uid_re = re.compile(
        rf"^Uid mode:\s*(?:{re.escape(op_name)}:\s*)?(allow|ignore|deny|default|foreground)\b",
        re.I,
    )
    op_re = re.compile(
        rf"^{re.escape(op_name)}:\s*(allow|ignore|deny|default|foreground)\b",
        re.I,
    )
    default_re = re.compile(
        r"\bDefault mode:\s*(allow|ignore|deny|default|foreground)\b",
        re.I,
    )
    out: dict[str, str] = {}
    for section in re.split(r"(?m)^PKG=", text)[1:]:
        pkg, _, raw = section.partition("\n")
        pkg = pkg.strip()
        if not pkg:
            continue
        found: list[str] = []
        saw_no_ops = False
        for line in raw.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            m = uid_re.match(stripped) or op_re.match(stripped)
            if m:
                found.append(m.group(1).lower())
                continue
            md = default_re.search(stripped)
            if md:
                found.append(md.group(1).lower())
                continue
            if re.fullmatch(r"No operations\.?", stripped, re.I):
                saw_no_ops = True
        if found:
            out[pkg] = max(found, key=lambda mode: rank[mode])
        elif saw_no_ops:
            out[pkg] = "default"
        else:
            out[pkg] = "unknown"
    return out


def parse_batterystats_top_uids(
    bs_text: str, uid_map: dict[int, list[str]], limit: int = 15
) -> dict[str, Any]:
    """Parse Global screen-off totals and top per-UID estimated mAh consumers."""
    screen_off: dict[str, str] = {}
    in_off = False
    for line in bs_text.splitlines():
        if "(on battery, screen off/doze)" in line:
            in_off = True
            continue
        if in_off:
            stripped = line.strip()
            if stripped.startswith("(") or stripped == "":
                break
            for key in ("wakelock:", "gnss:", "mobile_radio:", "wifi:"):
                if stripped.startswith(key):
                    screen_off[key.rstrip(":")] = stripped.split(":", 1)[1].strip()

    idx = bs_text.find("Estimated power use (mAh):")
    top_apps: list[dict[str, Any]] = []
    if idx != -1:
        rows: list[tuple[float, str, str]] = []
        for line in bs_text[idx:].splitlines()[:450]:
            m = re.match(r"^\s+UID\s+(\S+):\s+(\d+(?:\.\d+)?)\s*(.*)$", line, re.I)
            if m:
                rows.append((float(m.group(2)), m.group(1), m.group(3).strip()))
            elif rows and line.strip() == "":
                break
        for mah, tag, detail in sorted(rows, reverse=True)[:limit]:
            uid_num: Optional[int] = None
            m_u = re.match(r"^u(\d+)a(\d+)$", tag)
            if m_u:
                uid_num = int(m_u.group(1)) * 100000 + 10000 + int(m_u.group(2))
            elif tag.isdigit():
                uid_num = int(tag)
            pkgs = uid_map.get(uid_num, []) if uid_num is not None else []
            top_apps.append(
                {
                    "uid": tag,
                    "packages": pkgs[:3],
                    "mah": mah,
                    "detail": detail[:120],
                }
            )
    return {"screen_off": screen_off, "top_apps": top_apps}


def _adb_cmd(serial: Optional[str], *args: str) -> list[str]:
    cmd = [shutil.which("adb") or "adb"]
    if serial:
        cmd.extend(["-s", serial])
    cmd.extend(args)
    return cmd


def _run_adb(serial: Optional[str], *args: str, timeout: int = 20) -> tuple[int, str, str]:
    p = subprocess.run(
        _adb_cmd(serial, *args),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
    )
    return p.returncode, p.stdout, p.stderr


def _read_hw_serial(transport_serial: str) -> str:
    for prop in ("ro.serialno", "ro.boot.serialno"):
        try:
            rc, out, _ = _run_adb(transport_serial, "shell", "getprop", prop, timeout=10)
        except (OSError, subprocess.TimeoutExpired):
            continue
        if rc == 0:
            val = valid_hw_serial(out)
            if val:
                return val
    return ""


def pick_device(requested_serial: Optional[str]) -> tuple[str, str]:
    """Verify adb binary and return (serial, state), ignoring daemon startup banners."""
    if not shutil.which("adb"):
        raise RuntimeError("ADB_NOT_FOUND: `adb` is not installed or not in PATH.")
    rc, out, err = _run_adb(None, "devices", "-l")
    if rc != 0:
        raise RuntimeError(f"ADB_ERROR: {err.strip() or out.strip()}")

    devices: list[tuple[str, str]] = []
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
            ser = parts[0]
            rest = " ".join(parts[1:]).lower()
            state = "no_permissions" if rest.startswith("no permissions") else parts[1]
            devices.append((ser, state))

    if not devices:
        raise RuntimeError("NO_DEVICE: No Android device attached via ADB.")
    if requested_serial:
        for ser, state in devices:
            if ser == requested_serial:
                return ser, state
        raise RuntimeError(f"DEVICE_NOT_FOUND: Serial '{requested_serial}' not found.")
    if len(devices) > 1:
        if all(st == "device" for _, st in devices) and any(is_wireless_transport(s) for s, _ in devices):
            hw_values = [_read_hw_serial(s) for s, _ in devices]
            if all(hw_values) and len(set(hw_values)) == 1:
                usb = [s for s, _ in devices if not is_wireless_transport(s)]
                if usb:
                    return usb[0], "device"
                ip_port = [s for s, _ in devices if is_ip_port_transport(s)]
                return (ip_port[0] if ip_port else devices[0][0]), "device"
        names = ", ".join(f"{s}({st})" for s, st in devices)
        raise RuntimeError(f"MULTIPLE_DEVICES: Pass --serial <id>. Found: {names}")
    return devices[0]


def collect_live_probe(
    serial: Optional[str],
    redact_serial: bool = False,
    apps=None,
    ime_apps=None,
) -> dict[str, Any]:
    dev_serial, dev_state = pick_device(serial)
    if dev_state == "no_permissions":
        raise RuntimeError(
            "DEVICE_NO_PERMISSIONS: Insufficient USB permissions on Linux. Configure udev rules for Android USB devices and replug."
        )
    if dev_state != "device":
        raise RuntimeError(
            f"DEVICE_NOT_READY: Device is in state '{dev_state}'. Unlock phone and tap Allow on the USB/wireless debugging prompt, or reconnect Wireless Debugging."
        )

    redzone = load_redzone()
    oem_caps = load_oem_capabilities().get("oems", {})

    base_props = [
        "ro.serialno",
        "ro.boot.serialno",
        "ro.vivo.os.name", "ro.build.version.ota", "ro.oxygen.version", "ro.build.version.oplusrom",
        "ro.product.brand",
        "ro.product.manufacturer",
        "ro.product.model",
        "ro.product.device",
        "ro.build.version.release",
        "ro.build.version.sdk",
        "ro.build.display.id",
        "ro.product.locale",
        "persist.sys.locale",
        "gsm.network.type",
        "gsm.operator.alpha",
        "persist.dbg.volte_avail_ovr",
        "persist.dbg.ims_volte_enable",
    ]
    oem_props: list[str] = []
    oem_settings: list[tuple[str, str]] = []
    for entry in oem_caps.values():
        for prop in entry.get("probe_props", []):
            if prop not in base_props and prop not in oem_props:
                oem_props.append(prop)
        for item in entry.get("probe_settings", []):
            pair = (item["ns"], item["key"])
            if pair not in oem_settings:
                oem_settings.append(pair)

    all_props_str = " ".join(base_props + oem_props)
    oem_settings_lines = "\n".join(
        f'echo "{ns}.{key}=$(settings get {"--user 0 " if ns in ("secure", "system") else ""}{ns} {key} 2>/dev/null)"'
        for ns, key in oem_settings
    )

    batch1_script = f"""
echo "___PROPS___"
for p in {all_props_str}; do
  echo "$p=$(getprop $p 2>/dev/null)"
done
echo "___USERS___"
pm list users 2>/dev/null
echo "___PKGS_U0___"
pm list packages -U --user 0 2>/dev/null
echo "___DISABLED_PKGS_U0___"
pm list packages -d --user 0 2>/dev/null
echo "___ROLES___"
echo "ASSISTANT=$(cmd role get-role-holders --user 0 android.app.role.ASSISTANT 2>/dev/null)"
echo "WALLET=$(cmd role get-role-holders --user 0 android.app.role.WALLET 2>/dev/null)"
echo "BROWSER=$(cmd role get-role-holders --user 0 android.app.role.BROWSER 2>/dev/null)"
echo "___SETTINGS___"
echo "secure.assistant=$(settings get --user 0 secure assistant 2>/dev/null)"
echo "secure.voice_interaction_service=$(settings get --user 0 secure voice_interaction_service 2>/dev/null)"
echo "secure.voice_recognition_service=$(settings get --user 0 secure voice_recognition_service 2>/dev/null)"
echo "secure.default_input_method=$(settings get --user 0 secure default_input_method 2>/dev/null)"
echo "secure.enabled_input_methods=$(settings get --user 0 secure enabled_input_methods 2>/dev/null)"
echo "secure.location_mode=$(settings get --user 0 secure location_mode 2>/dev/null)"
echo "global.assisted_gps_enabled=$(settings get global assisted_gps_enabled 2>/dev/null)"
echo "global.wifi_scan_always_enabled=$(settings get global wifi_scan_always_enabled 2>/dev/null)"
echo "global.ble_scan_always_enabled=$(settings get global ble_scan_always_enabled 2>/dev/null)"
echo "global.adb_enabled=$(settings get global adb_enabled 2>/dev/null)"
echo "global.adb_wifi_enabled=$(settings get global adb_wifi_enabled 2>/dev/null)"
echo "global.development_settings_enabled=$(settings get global development_settings_enabled 2>/dev/null)"
{oem_settings_lines}
echo "___MARKET_HANDLER___"
cmd package resolve-activity --brief --user 0 -a android.intent.action.VIEW -d "market://details?id=com.whatsapp" 2>/dev/null | tail -n 1 || true
echo "___VIS_SERVICES___"
cmd package query-services --user 0 -a android.service.voice.VoiceInteractionService 2>/dev/null | grep -E "ServiceInfo:|ApplicationInfo:|name=|packageName="
echo "___RECOG_SERVICES___"
cmd package query-services --user 0 -a android.speech.RecognitionService 2>/dev/null | grep -E "ServiceInfo:|ApplicationInfo:|name=|packageName="
echo "___DOZE_WHITELIST___"
dumpsys deviceidle whitelist 2>/dev/null
echo "___VOICEINTERACTION___"
dumpsys voiceinteraction 2>/dev/null | head -n 60
echo "___IME_LIST___"
ime list -s 2>/dev/null || true
"""
    rc1, out1, err1 = _run_adb(dev_serial, "shell", batch1_script, timeout=30)
    if rc1 != 0 and "___PROPS___" not in out1:
        raise RuntimeError(f"ADB_BATCH1_FAILED (rc={rc1}): {err1.strip() or out1.strip()}")

    sections: dict[str, str] = {}
    cur_sec = None
    buf: list[str] = []
    for line in out1.splitlines():
        m = re.match(r"^___([A-Z0-9_]+)___$", line.strip())
        if m:
            if cur_sec:
                sections[cur_sec] = "\n".join(buf)
            cur_sec = m.group(1)
            buf = []
        else:
            buf.append(line)
    if cur_sec:
        sections[cur_sec] = "\n".join(buf)

    props: dict[str, str] = {}
    for line in sections.get("PROPS", "").splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            props[k.strip()] = v.strip()

    pkgs_u0_text = sections.get("PKGS_U0", "")
    installed_u0: set[str] = set()
    uid_map: dict[int, list[str]] = {}
    for line in pkgs_u0_text.splitlines():
        m = re.match(r"package:(\S+)\s+uid:(\d+)", line.strip())
        if m:
            pkg, uid = m.group(1), int(m.group(2))
            installed_u0.add(pkg)
            uid_map.setdefault(uid, []).append(pkg)
        elif line.startswith("package:"):
            pkg_tok = line.split("package:", 1)[1].strip().split()[0]
            if pkg_tok:
                installed_u0.add(pkg_tok)

    disabled_u0: set[str] = set()
    for line in sections.get("DISABLED_PKGS_U0", "").splitlines():
        if line.strip().startswith("package:"):
            pkg_tok = line.strip().split("package:", 1)[1].strip().split()[0]
            if pkg_tok:
                disabled_u0.add(pkg_tok)

    pm_ok = len(installed_u0) > 0
    os_family = detect_os_family(props, pm_ok=pm_ok)
    if os_family == "huawei_harmonyos_next":
        raise RuntimeError("UNSUPPORTED_OS: Huawei HarmonyOS NEXT")
    if not pm_ok:
        raise RuntimeError("Cannot verify user 0 package inventory. Use manual diagnosis.")
    users = parse_users(sections.get("USERS", ""))

    saw_security_exception = False
    roles: dict[str, str] = {}
    for line in sections.get("ROLES", "").splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            if "SecurityException" in v or "Permission denial" in v:
                saw_security_exception = True
            roles[k.strip()] = _clean_setting_value(v)

    settings: dict[str, str] = {}
    for line in sections.get("SETTINGS", "").splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            if "SecurityException" in v or "Permission denial" in v:
                saw_security_exception = True
            settings[k.strip()] = _clean_setting_value(v)

    doze_user: list[str] = []
    doze_all: list[str] = []
    for line in sections.get("DOZE_WHITELIST", "").splitlines():
        parts = [p.strip() for p in line.split(",")]
        if len(parts) >= 2:
            if not re.fullmatch(r"[\w.]+", parts[1], re.ASCII):
                continue
            doze_all.append(parts[1])
            if parts[0] == "user":
                doze_user.append(parts[1])

    cats = redzone.get("app_categories") or redzone.get("vn_app_categories", {})
    installed_by_cat: dict[str, list[str]] = {}
    for cname, plist in cats.items():
        installed_by_cat[cname] = [p for p in plist if p in installed_u0]

    companion_perm_targets: dict[str, list[str]] = {
        pkg: ["android.permission.BLUETOOTH_CONNECT"]
        for pkg in installed_by_cat.get("wearables_and_car_companions", [])
    }
    notify_targets = {pkg: ["android.permission.POST_NOTIFICATIONS"]
                      for key in ("messaging_core", "banking_and_payments")
                      for pkg in installed_by_cat.get(key, [])}
    unavailable_apps = []
    for pkg in apps or []:
        pkg = pkg.strip()
        if not re.fullmatch(r"[A-Za-z][\w]*(?:\.[A-Za-z]\w*)+", pkg, re.ASCII):
            raise RuntimeError("INVALID_PACKAGE")
        if pkg not in installed_u0:
            unavailable_apps.append(pkg)
            continue
        notify_targets[pkg] = ["android.permission.POST_NOTIFICATIONS"]

    raw_default_ime = settings.get("secure.default_input_method", "")
    default_ime = "" if raw_default_ime in ("", "null") else raw_default_ime
    default_ime_pkg = default_ime.split("/", 1)[0] if "/" in default_ime else ""
    enabled_ime_pkgs: list[str] = []
    for line in sections.get("IME_LIST", "").splitlines():
        token = line.strip()
        if "/" in token:
            cand = token.split("/", 1)[0].strip()
            if re.fullmatch(r"[A-Za-z][\w]*(?:\.[A-Za-z]\w*)+", cand, re.ASCII) and cand not in enabled_ime_pkgs:
                enabled_ime_pkgs.append(cand)
    if not enabled_ime_pkgs:
        raw_enabled_ime = settings.get("secure.enabled_input_methods", "")
        if raw_enabled_ime and raw_enabled_ime != "null":
            for entry in raw_enabled_ime.split(":"):
                if "/" in entry:
                    cand = entry.split("/", 1)[0].strip()
                    if re.fullmatch(r"[A-Za-z][\w]*(?:\.[A-Za-z]\w*)+", cand, re.ASCII) and cand not in enabled_ime_pkgs:
                        enabled_ime_pkgs.append(cand)

    ime_unavailable: list[str] = []
    explicit_ime_pkgs: list[str] = []
    for pkg in ime_apps or []:
        pkg = pkg.strip()
        if not pkg:
            continue
        if not re.fullmatch(r"[A-Za-z][\w]*(?:\.[A-Za-z]\w*)+", pkg, re.ASCII):
            raise RuntimeError("INVALID_PACKAGE")
        if pkg not in installed_u0:
            ime_unavailable.append(pkg)
            continue
        if pkg not in explicit_ime_pkgs:
            explicit_ime_pkgs.append(pkg)

    auto_ime_pkgs: list[str] = []
    if default_ime_pkg and default_ime_pkg in installed_u0 and default_ime_pkg not in explicit_ime_pkgs:
        auto_ime_pkgs.append(default_ime_pkg)
    for cand in enabled_ime_pkgs:
        if len(auto_ime_pkgs) >= 3:
            break
        if cand in installed_u0 and cand not in explicit_ime_pkgs and cand not in auto_ime_pkgs:
            if not any(cand.startswith(pref) for pref in STOCK_IME_PREFIXES):
                auto_ime_pkgs.append(cand)
    ime_probe_pkgs = explicit_ime_pkgs + auto_ime_pkgs
    ime_perm_targets: dict[str, list[str]] = {
        pkg: ["android.permission.RECORD_AUDIO"] for pkg in ime_probe_pkgs
    }

    all_perm_targets: dict[str, list[str]] = {}
    for src_map in (
        notify_targets,
        VOICE_PERM_TARGETS,
        PERSONAL_ASSISTANT_PERM_TARGETS,
        EXTRA_CAR_PERM_TARGETS,
        companion_perm_targets,
        GPS_PERM_TARGETS,
        LOCALE_PERM_TARGETS,
        ime_perm_targets,
    ):
        for pkg, plist in src_map.items():
            all_perm_targets.setdefault(pkg, [])
            for perm in plist:
                if perm not in all_perm_targets[pkg]:
                    all_perm_targets[pkg].append(perm)

    bucket_pkgs = sorted(
        {p for plist in installed_by_cat.values() for p in plist}
        | set(doze_user)
        | set(notify_targets)
        | set(ime_probe_pkgs)
    )

    awk_u0_filter = (
        "/^Hidden system packages:/{done=1; f=0; next} "
        "done{next} "
        "/^[[:space:]]+User 0:/{if(seen){done=1; f=0; next} seen=1; f=1; print; next} "
        "f && (/^[[:space:]]+User [1-9][0-9]*:/ || /^  Package \\[/){done=1; f=0; next} "
        "f{print}"
    )
    awk_locale_filter = (
        "/^Hidden system packages:/{done=1; next} "
        "done{next} "
        "/User 0:|CHANGE_CONFIGURATION:|Package \\[/{print}"
    )

    batch2_lines = [
        'echo "___GEARHEAD_FLAGS___"',
        'dumpsys package com.google.android.projection.gearhead 2>/dev/null | grep -m1 "pkgFlags=" || true',
    ]
    for pkg in all_perm_targets:
        if pkg in installed_u0:
            batch2_lines.append(f'echo "___PERM_{pkg}___"')
            flt = awk_locale_filter if pkg in LOCALE_PERM_TARGETS else awk_u0_filter
            batch2_lines.append(f"dumpsys package {pkg} 2>/dev/null | awk '{flt}'")
    batch2_lines.append('echo "___BUCKETS___"')
    for pkg in bucket_pkgs:
        batch2_lines.append(
            f'echo "{pkg}=$(am get-standby-bucket --user 0 {pkg} 2>/dev/null)"'
        )
    batch2_lines.append('echo "___APPOPS___"')
    for pkg in bucket_pkgs:
        batch2_lines.append(f'echo "PKG={pkg}"')
        batch2_lines.append(
            f'for _op in RUN_IN_BACKGROUND RUN_ANY_IN_BACKGROUND WAKE_LOCK; do '
            f'echo "OP=$_op"; appops get --user 0 {pkg} "$_op" 2>/dev/null || true; done'
        )
    if ime_probe_pkgs:
        batch2_lines.append('echo "___IME_MIC_APPOPS___"')
        for pkg in ime_probe_pkgs:
            batch2_lines.append(f'echo "PKG={pkg}"')
            batch2_lines.append(f'appops get --user 0 {pkg} RECORD_AUDIO 2>/dev/null || true')

    rc2, out2, err2 = _run_adb(dev_serial, "shell", "\n".join(batch2_lines), timeout=45)
    if rc2 != 0 and "___GEARHEAD_FLAGS___" not in out2:
        raise RuntimeError(f"ADB_BATCH2_FAILED (rc={rc2}): {err2.strip() or out2.strip()}")

    sec2: dict[str, str] = {}
    cur = None
    b2: list[str] = []
    for line in out2.splitlines():
        m = re.match(r"^___([A-Za-z0-9_.]+)___$", line.strip())
        if m:
            if cur:
                sec2[cur] = "\n".join(b2)
            cur = m.group(1)
            b2 = []
        else:
            b2.append(line)
    if cur:
        sec2[cur] = "\n".join(b2)

    gh_flags = sec2.get("GEARHEAD_FLAGS", "")
    if "com.google.android.projection.gearhead" not in installed_u0:
        aa_cap = "not_installed"
    elif "SYSTEM" in gh_flags:
        aa_cap = "system_ready"
    else:
        aa_cap = "user_only_limited"

    perms_report: dict[str, dict[str, Optional[bool]]] = {}
    voice_perms_report: dict[str, dict[str, Optional[bool]]] = {}
    personal_perms_report: dict[str, dict[str, Optional[bool]]] = {}
    extra_car_perms_report: dict[str, dict[str, Optional[bool]]] = {}
    gps_perms_report: dict[str, dict[str, Optional[bool]]] = {}
    for pkg, wanted in all_perm_targets.items():
        if pkg in installed_u0:
            raw_perm_dump = sec2.get(f"PERM_{pkg}", "")
            if pkg in LOCALE_PERM_TARGETS:
                parsed_p = {p: parse_permission_any_scope(raw_perm_dump, p) for p in wanted}
            else:
                parsed_p = parse_user0_permissions(raw_perm_dump, wanted)
            perms_report[pkg] = parsed_p
            if pkg in VOICE_PERM_TARGETS:
                voice_perms_report[pkg] = {k: parsed_p[k] for k in VOICE_PERM_TARGETS[pkg]}
            if pkg in PERSONAL_ASSISTANT_PERM_TARGETS:
                personal_perms_report[pkg] = {k: parsed_p[k] for k in PERSONAL_ASSISTANT_PERM_TARGETS[pkg]}
            if pkg in EXTRA_CAR_PERM_TARGETS or pkg in companion_perm_targets:
                extra_car_perms_report.setdefault(pkg, {})
                for k in EXTRA_CAR_PERM_TARGETS.get(pkg, []) + companion_perm_targets.get(pkg, []):
                    extra_car_perms_report[pkg][k] = parsed_p[k]
            if pkg in GPS_PERM_TARGETS:
                gps_perms_report[pkg] = {k: parsed_p[k] for k in GPS_PERM_TARGETS[pkg]}

    disabled_gms_packages = [
        p for p in ("com.google.android.gms", "com.google.android.gsf", "com.android.vending") if p in disabled_u0
    ]
    if disabled_gms_packages:
        gms_status = "disabled_by_oem"
    elif "com.google.android.gms" in installed_u0 and "com.android.vending" in installed_u0:
        gms_status = "ready"
    elif "com.google.android.gms" in installed_u0:
        gms_status = "gms_only_no_playstore"
    else:
        gms_status = "missing_gms"

    if os_family == "xiaomi_hyperos":
        adb_write_readiness = (
            "ready" if props.get("persist.security.adbinput", "").strip() == "1" else "security_settings_disabled"
        )
    elif os_family == "oppo_coloros":
        adb_write_readiness = (
            "permission_monitoring_blocked" if saw_security_exception else "check_permission_monitoring"
        )
    else:
        adb_write_readiness = "security_exception_detected" if saw_security_exception else "ready"

    region_signals = {
        "system_locale": props.get("persist.sys.locale") or props.get("ro.product.locale", ""),
        "miui_region": props.get("ro.miui.region", ""),
        "oplus_region": props.get("ro.oplus.regionmark") or props.get("persist.sys.oplus.region", ""),
        "hw_country": props.get("ro.hw.country", ""),
    }
    security_exit = {
        "adb_enabled": settings.get("global.adb_enabled", ""),
        "adb_wifi_enabled": settings.get("global.adb_wifi_enabled", ""),
        "development_settings_enabled": settings.get("global.development_settings_enabled", ""),
    }
    hw_serial = valid_hw_serial(props.get("ro.serialno", ""), props.get("ro.boot.serialno", ""))
    transport_type = "wireless" if is_wireless_transport(dev_serial) else "usb"
    binding_identity = hw_serial or dev_serial
    binding_source = "ro.serialno" if hw_serial else "transport"
    extra_redactions = [s for s in (dev_serial, hw_serial) if s] if redact_serial else None

    installed_oem_stores = [
        p for p in redzone.get("oem_app_stores", {}).get(os_family, []) if p in installed_u0
    ]
    debloat_candidates_installed = [
        p for p in redzone.get("safe_debloat_candidates", {}).get(os_family, []) if p in installed_u0
    ]
    market_link_handler = _clean_setting_value(sections.get("MARKET_HANDLER", ""))
    morelocale2_pkg = "jp.co.c_miyabi.morelocales"
    morelocale2_installed = morelocale2_pkg in installed_u0
    morelocale2_granted = (
        perms_report.get(morelocale2_pkg, {}).get("android.permission.CHANGE_CONFIGURATION")
        if morelocale2_installed
        else None
    )

    buckets: dict[str, Optional[int]] = {}
    for line in sec2.get("BUCKETS", "").splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            v = v.strip()
            buckets[k.strip()] = int(v) if v.isdigit() else None

    appops_user0 = parse_appops_block(sec2.get("APPOPS", ""))
    ime_mic_appops = parse_single_appop_block(sec2.get("IME_MIC_APPOPS", ""), "RECORD_AUDIO")
    doze_user_set = set(doze_user)
    ime_report = {
        "default_input_method": default_ime,
        "default_package": default_ime_pkg,
        "enabled_packages": enabled_ime_pkgs,
        "inspected_packages": ime_probe_pkgs,
        "unavailable": ime_unavailable,
        "apps": {
            pkg: {
                "in_doze_whitelist": pkg in doze_user_set,
                "standby_bucket": buckets.get(pkg),
                "record_audio_granted": perms_report.get(pkg, {}).get("android.permission.RECORD_AUDIO"),
                "record_audio_appop": ime_mic_appops.get(pkg, "unknown"),
                "background_appops": appops_user0.get(pkg, {}),
            }
            for pkg in ime_probe_pkgs
        },
    }

    # Batch 3: batterystats (graceful timeout fallback) + filtered speech logcat
    try:
        rc3, bs_out, _ = _run_adb(dev_serial, "shell", "dumpsys batterystats --charged 2>/dev/null", timeout=30)
        battery = parse_batterystats_top_uids(bs_out, uid_map, limit=15) if rc3 == 0 else {"screen_off": {}, "top_apps": [], "unavailable": True}
    except subprocess.TimeoutExpired:
        battery = {"screen_off": {}, "top_apps": [], "timed_out": True}

    try:
        _, log_out, _ = _run_adb(
            dev_serial,
            "shell",
            'logcat -d 2>/dev/null | grep -iE "SodaSpeechRecognizer|RecognitionServiceImpl|MICROPHONE_UNAVAILABLE|GsaVoiceInteraction" | tail -n 15',
            timeout=10,
        )
        voice_errors = [
            sanitize_text(l, redact_serial=redact_serial, extra_secrets=extra_redactions)
            for l in log_out.splitlines()
            if l.strip()
        ]
    except subprocess.TimeoutExpired:
        voice_errors = []

    vis_services = parse_query_services(sections.get("VIS_SERVICES", ""))
    recog_services = parse_query_services(sections.get("RECOG_SERVICES", ""))

    preferred_vis = next(
        (s for s in vis_services if "googlequicksearchbox" in s and "GsaVoiceInteractionService" in s),
        next((s for s in vis_services if "googlequicksearchbox" in s), None),
    )
    preferred_recog = next(
        (s for s in recog_services if s == "com.google.android.tts/com.google.android.apps.speech.tts.googletts.service.GoogleTTSRecognitionService"),
        next(
            (s for s in recog_services if s.startswith("com.google.android.tts/")),
            next((s for s in recog_services if "google" in s.lower()), None),
        ),
    )

    vi_dump = sections.get("VOICEINTERACTION", "")
    vi_active = "(No active implementation)" not in vi_dump and "mComponent=" in vi_dump

    sdk = int(props["ro.build.version.sdk"]) if props.get("ro.build.version.sdk", "").isdigit() else None
    notification_permissions = {
        pkg: perms_report.get(pkg, {}).get("android.permission.POST_NOTIFICATIONS") for pkg in notify_targets
    }
    notifications = notification_diagnostics.collect(
        _run_adb, dev_serial, notify_targets, uid_map, sec2, disabled_u0, notification_permissions, sdk or 0)
    notifications["unavailable"] = unavailable_apps
    salt = secrets.token_hex(16)
    return {
        "schema_version": 2,
        "gms_functional_test": "unverified",
        "notification_permissions_user0": notification_permissions,
        "notifications": notifications,
        "probed_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "device": {
            "binding": {"salt": salt, "digest": digest([salt, binding_identity]), "source": binding_source},
            "transport": transport_type,
            "rom_version": rom_version({"os_family": os_family, "build_display": props.get("ro.build.display.id", "")}, props),
            "serial": "[REDACTED_SERIAL]" if redact_serial else dev_serial,
            "brand": props.get("ro.product.brand", ""),
            "manufacturer": props.get("ro.product.manufacturer", ""),
            "model": props.get("ro.product.model", ""),
            "device": props.get("ro.product.device", ""),
            "android_release": props.get("ro.build.version.release", ""),
            "sdk": sdk,
            "build_display": props.get("ro.build.display.id", ""),
            "os_family": os_family,
            "oem_profile": OEM_PROFILE_MAP.get(os_family, OEM_PROFILE_MAP["generic_aosp"]),
            "oem_status": OEM_STATUS_MAP.get(os_family, "unsupported"),
        },
        "users": users,
        "gms_status": gms_status,
        "disabled_gms_packages": disabled_gms_packages,
        "adb_write_readiness": adb_write_readiness,
        "region_signals": region_signals,
        "security_exit": security_exit,
        "installed_oem_stores": installed_oem_stores,
        "market_link_handler": market_link_handler,
        "debloat_candidates_installed": debloat_candidates_installed,
        "android_auto_capability": aa_cap,
        "location": {
            "location_mode": settings.get("secure.location_mode", ""),
            "assisted_gps_enabled": settings.get("global.assisted_gps_enabled", ""),
            "wifi_scan_always_enabled": settings.get("global.wifi_scan_always_enabled", ""),
            "maps_permissions_user0": gps_perms_report.get("com.google.android.apps.maps", {}),
            "gms_permissions_user0": gps_perms_report.get("com.google.android.gms", {}),
        },
        "locale": {
            "morelocale2_installed": morelocale2_installed,
            "morelocale2_change_config_granted": morelocale2_granted,
        },
        "network": {
            "network_type": props.get("gsm.network.type", ""),
            "operator": props.get("gsm.operator.alpha", ""),
            "volte_avail_ovr": props.get("persist.dbg.volte_avail_ovr", ""),
            "ims_volte_enable": props.get("persist.dbg.ims_volte_enable", ""),
        },
        "voice": {
            "role_assistant": roles.get("ASSISTANT", ""),
            "voice_interaction_active": vi_active,
            "available_vis": vis_services,
            "available_recognition": recog_services,
            "preferred_google_vis": preferred_vis,
            "preferred_google_recognition": preferred_recog,
            "recent_errors": voice_errors,
        },
        "ime": ime_report,
        "roles": roles,
        "settings": settings,
        "permissions_user0": perms_report,
        "voice_permissions_user0": voice_perms_report,
        "personal_assistant_permissions_user0": personal_perms_report,
        "extra_car_permissions_user0": extra_car_perms_report,
        "doze_whitelist_user": sorted(set(doze_user)),
        "doze_whitelist_all_count": len(set(doze_all)),
        "installed_categories": installed_by_cat,
        "installed_u0_count": len(installed_u0),
        "standby_buckets": buckets,
        "appops_user0": appops_user0,
        "battery": battery,
    }


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Read-only universal probe for Chinese domestic Android phones."
    )
    parser.add_argument("--apps", help="Additional user-0 package names, comma separated")
    parser.add_argument("--ime", help="Additional user-0 third-party keyboard (IME) package names, comma separated")
    parser.add_argument("--serial", help="Target ADB device serial (optional when single device)")
    parser.add_argument("--out", help="Write probe JSON to this path instead of stdout")
    parser.add_argument("--redact-serial", action="store_true", help="Redact device serial in output JSON")
    args = parser.parse_args(argv)

    try:
        report = collect_live_probe(
            args.serial,
            redact_serial=args.redact_serial,
            apps=args.apps.split(",") if args.apps else [],
            ime_apps=args.ime.split(",") if args.ime else [],
        )
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    payload = json.dumps(report, indent=2, ensure_ascii=False)
    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        with open(out_path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(payload + "\n")
        print(
            f"Probe saved to {out_path} | os_family={report['device']['os_family']} "
            f"| model={report['device']['model']} | aa={report['android_auto_capability']}"
        )
    else:
        print(payload)
    return 0


if __name__ == "__main__":
    sys.exit(main())
