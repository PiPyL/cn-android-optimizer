#!/usr/bin/env python3
"""Deterministic OWASP LLM01 guardrail & schema validator for community-researched actions.

Python 3.9+ standard library only. Supported platforms: macOS, Linux, Windows.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urlparse

SKILL_ROOT = Path(__file__).resolve().parent.parent
SCHEMA_PATH = SKILL_ROOT / "references" / "action-schema.json"
REDZONE_PATH = SKILL_ROOT / "references" / "safety-redzone.json"

VALID_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{2,47}$")
VALID_PKG_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)+$")
VALID_KEY_RE = re.compile(r"^[A-Za-z0-9_.-]{1,80}$")
VALID_SETTING_VAL_RE = re.compile(r"^[A-Za-z0-9_./:-]{0,160}$")
CONTROL_CHAR_RE = re.compile(r"[\r\n\x00-\x1f\x7f]")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
UNSAFE_UI_LINK_RE = re.compile(
    r"(?i)(?:http://|\.(?:apk|apks|xapk|sh|exe|bat|cmd|ps1)\b|\bcurl\s+|\bwget\s+|\bfastboot\b)"
)


from device_policy import removal_allowed, rom_version


def load_schema() -> dict[str, Any]:
    return json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))


def load_redzone() -> dict[str, Any]:
    return json.loads(REDZONE_PATH.read_text(encoding="utf-8"))


def is_redzone_package(pkg: str, redzone: dict[str, Any]) -> bool:
    deny = redzone.get("never_uninstall_or_disable", {})
    if pkg in deny.get("aosp_exact", []):
        return True
    for pref in deny.get("aosp_prefixes", []):
        if pref.endswith("."):
            if pkg.startswith(pref):
                return True
        elif pkg == pref:
            return True
    for group_name, pkgs in deny.items():
        if group_name in {"aosp_prefixes", "aosp_exact"}:
            continue
        if isinstance(pkgs, list) and pkg in pkgs:
            return True
    return False


def _is_plain_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool)


def _validate_url(url: Any, blocked_exts: list[str]) -> Optional[tuple[str, str]]:
    if not isinstance(url, str) or not url.strip() or CONTROL_CHAR_RE.search(url) or any(ch.isspace() for ch in url):
        return ("INVALID_SOURCE_URL", "source_url must be a non-empty HTTPS URL without whitespace.")
    try:
        parsed = urlparse(url)
        if parsed.username or parsed.password or not parsed.hostname:
            return ("INVALID_SOURCE_URL", "Credentials or invalid host.")
    except ValueError:
        return ("INVALID_SOURCE_URL", "Invalid URL.")
    if parsed.scheme != "https" or not parsed.netloc or "." not in parsed.netloc:
        return ("INVALID_SOURCE_URL", f"source_url must use https:// with a valid host (got '{url}').")
    path_l = (parsed.path or "").lower()
    query_l = (parsed.query or "").lower()
    for ext in blocked_exts:
        if path_l.endswith(ext) or ext in path_l.split("/")[-1] or ext in query_l:
            return ("APK_OR_BINARY_URL_BLOCKED", f"Blocked binary/script/APK URL extension '{ext}' in '{url}'.")
    return None


def _validate_date(raw_date: Any, today: dt.date, max_age_days: int) -> Optional[tuple[str, str]]:
    if not isinstance(raw_date, str) or not DATE_RE.match(raw_date):
        return ("STALE_OR_INVALID_DATE", f"published_at must be YYYY-MM-DD (got '{raw_date}').")
    try:
        parsed = dt.date.fromisoformat(raw_date)
    except ValueError:
        return ("STALE_OR_INVALID_DATE", f"Invalid calendar date '{raw_date}'.")
    age = (today - parsed).days
    if age < -7:
        return ("STALE_OR_INVALID_DATE", f"published_at '{raw_date}' is in the future.")
    if age > max_age_days:
        return ("STALE_OR_INVALID_DATE", f"published_at '{raw_date}' is older than {max_age_days} days ({age}d).")
    return None


def validate_actions_payload(
    payload: Any,
    probe: Optional[dict[str, Any]] = None,
    today: Optional[dt.date] = None,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Validate candidate community actions strictly; return (valid_actions, rejected_actions)."""
    schema = load_schema()
    redzone = load_redzone()
    ref_today = today or dt.date.today()

    if not isinstance(payload, dict) or not isinstance(payload.get("actions"), list):
        return [], [{"id": "<payload>", "reason": "INVALID_PAYLOAD", "detail": "Top-level object must contain an 'actions' list."}]

    allowed_types = set(schema["allowed_types"])
    required_common = schema["required_common_fields"]
    forbidden_keys = set(schema["forbidden_action_keys"])
    allowed_ns = set(schema["allowed_settings_namespaces"])
    denied_keys = {k.lower() for k in schema["denylisted_setting_keys"]}
    allowed_appops = set(schema["allowed_appops"])
    allowed_modes = set(schema["allowed_appops_modes"])
    allowed_buckets = set(schema["allowed_standby_buckets"])
    allowed_perms = set(schema["allowed_grant_permissions"])
    min_conf = schema["min_confirmations_by_type"]
    blocked_exts = schema["blocked_url_extensions"]
    max_age_days = int(schema["max_source_age_days"])

    all_oem_stores: set[str] = set()
    for store_list in redzone.get("oem_app_stores", {}).values():
        all_oem_stores.update(store_list)
    gms_ready = (probe or {}).get("gms_status", "ready") == "ready"

    valid: list[dict[str, Any]] = []
    rejected: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    def reject(aid: Any, reason: str, detail: str) -> None:
        rejected.append({"id": str(aid or "<unknown>"), "reason": reason, "detail": detail})

    for idx, act in enumerate(payload["actions"]):
        if not isinstance(act, dict):
            reject(f"index:{idx}", "INVALID_ACTION_OBJECT", "Action entry must be a JSON object.")
            continue

        aid = act.get("id", f"index:{idx}")

        # 1. Reject forbidden shell/script/APK fields immediately
        bad_keys = sorted(forbidden_keys.intersection(act.keys()))
        if bad_keys:
            reject(aid, "SHELL_INJECTION_DETECTED", f"Forbidden field(s) present: {', '.join(bad_keys)}.")
            continue

        # 2. Check required common fields
        missing = [f for f in required_common if f not in act or act[f] is None]
        if missing:
            reject(aid, "MISSING_REQUIRED_FIELD", f"Missing required field(s): {', '.join(missing)}.")
            continue

        if not isinstance(aid, str) or not VALID_ID_RE.match(aid):
            reject(aid, "INVALID_ACTION_ID", "id must match ^[a-z0-9][a-z0-9_-]{2,47}$.")
            continue
        if aid in seen_ids:
            reject(aid, "DUPLICATE_ACTION_ID", f"Duplicate action id '{aid}'.")
            continue

        atype = act["type"]
        if not isinstance(atype, str) or atype not in allowed_types:
            reject(aid, "DISALLOWED_ACTION_TYPE", f"Action type '{atype}' is not in allowlist.")
            continue

        if any(isinstance(value, (list, dict)) for value in act.values()):
            reject(aid, "INVALID_METADATA", "Action fields must be scalar.")
            continue
        title = act["title"]
        rom_ver = act["rom_version"]
        if (
            not isinstance(title, str)
            or not title.strip()
            or len(title) > 120
            or CONTROL_CHAR_RE.search(title)
            or not isinstance(rom_ver, str)
            or not rom_ver.strip()
            or len(rom_ver) > 80
            or CONTROL_CHAR_RE.search(rom_ver)
        ):
            reject(aid, "INVALID_METADATA", "title and rom_version must be single-line non-empty strings.")
            continue

        url_err = _validate_url(act["source_url"], blocked_exts)
        if url_err:
            reject(aid, url_err[0], url_err[1])
            continue

        date_err = _validate_date(act["published_at"], ref_today, max_age_days)
        if date_err:
            reject(aid, date_err[0], date_err[1])
            continue

        confirmations = act["confirmations"]
        if not _is_plain_int(confirmations) or confirmations < int(min_conf.get(atype, 1)):
            reject(
                aid,
                "INSUFFICIENT_CONFIRMATIONS",
                f"Action type '{atype}' requires confirmations >= {min_conf.get(atype, 1)} (got {confirmations}).",
            )
            continue

        risk_tier = act["risk_tier"]
        if not _is_plain_int(risk_tier) or risk_tier not in {1, 2, 3}:
            reject(aid, "INVALID_RISK_TIER", f"risk_tier must be 1, 2, or 3 (got {risk_tier}).")
            continue

        # 3. Type-specific strict validation
        if atype == "ui_step":
            menu_path = act.get("menu_path")
            instruction = act.get("instruction")
            if (
                not isinstance(menu_path, str)
                or not menu_path.strip()
                or CONTROL_CHAR_RE.search(menu_path)
                or not isinstance(instruction, str)
                or not instruction.strip()
                or CONTROL_CHAR_RE.search(instruction)
            ):
                reject(aid, "MISSING_REQUIRED_FIELD", "ui_step requires single-line menu_path and instruction.")
                continue
            if UNSAFE_UI_LINK_RE.search(instruction) or UNSAFE_UI_LINK_RE.search(menu_path):
                reject(aid, "APK_OR_BINARY_URL_BLOCKED", "ui_step must not instruct APK/shell/fastboot downloads.")
                continue

        elif atype == "settings_put":
            ns = act.get("namespace")
            key = act.get("key")
            val = act.get("value")
            orig = act.get("original_value")
            if ns not in allowed_ns:
                reject(aid, "DISALLOWED_NAMESPACE", f"settings_put namespace '{ns}' not in {sorted(allowed_ns)}.")
                continue
            if not isinstance(key, str) or not VALID_KEY_RE.match(key):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe setting key '{key}'.")
                continue
            if key.lower() in denied_keys:
                reject(aid, "DENYLISTED_SETTING_KEY", f"Setting key '{key}' is security-sensitive and blocked.")
                continue
            if not isinstance(val, str) or not VALID_SETTING_VAL_RE.match(val):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe setting value '{val}'.")
                continue
            if not isinstance(orig, str) or (orig != "null" and not VALID_SETTING_VAL_RE.match(orig)):
                reject(aid, "MISSING_ROLLBACK_BASELINE", "settings_put requires live string original_value (or 'null') for journaled rollback.")
                continue
            if risk_tier != 3:
                reject(aid, "INVALID_RISK_TIER", "Community settings_put actions must carry risk_tier=3.")
                continue

        elif atype == "appops_set":
            pkg = act.get("package")
            op = act.get("op")
            mode = act.get("mode")
            orig_mode = act.get("original_mode")
            if not isinstance(pkg, str) or not VALID_PKG_RE.match(pkg):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe package name '{pkg}'.")
                continue
            if op not in allowed_appops or mode not in allowed_modes:
                reject(aid, "INVALID_APPOPS_PARAMS", f"Disallowed appops op='{op}' or mode='{mode}'.")
                continue
            if orig_mode not in allowed_modes:
                reject(aid, "MISSING_ROLLBACK_BASELINE", "appops_set requires original_mode for journaled rollback.")
                continue
            if mode == "ignore" and is_redzone_package(pkg, redzone):
                reject(aid, "REDZONE_BLOCKED", f"Refusing appops ignore on Red-Zone package '{pkg}'.")
                continue

        elif atype == "deviceidle":
            pkg = act.get("package")
            dact = act.get("action")
            was_wl = act.get("was_whitelisted")
            if not isinstance(pkg, str) or not VALID_PKG_RE.match(pkg):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe package name '{pkg}'.")
                continue
            if dact not in {"add", "remove"}:
                reject(aid, "INVALID_DEVICEIDLE_ACTION", f"deviceidle action must be 'add' or 'remove' (got '{dact}').")
                continue
            if not isinstance(was_wl, bool):
                reject(aid, "MISSING_ROLLBACK_BASELINE", "deviceidle requires boolean was_whitelisted for journaled rollback.")
                continue
            if dact == "remove" and is_redzone_package(pkg, redzone):
                reject(aid, "REDZONE_BLOCKED", f"Refusing deviceidle remove on Red-Zone package '{pkg}'.")
                continue

        elif atype == "standby_bucket":
            pkg = act.get("package")
            bucket = act.get("bucket")
            orig_bucket = act.get("original_bucket")
            if not isinstance(pkg, str) or not VALID_PKG_RE.match(pkg):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe package name '{pkg}'.")
                continue
            if bucket not in allowed_buckets:
                reject(aid, "INVALID_BUCKET", f"Disallowed standby bucket '{bucket}'.")
                continue
            if orig_bucket not in allowed_buckets:
                reject(aid, "MISSING_ROLLBACK_BASELINE", "standby_bucket requires original_bucket for journaled rollback.")
                continue
            if bucket in {"frequent", "rare"} and is_redzone_package(pkg, redzone):
                reject(aid, "REDZONE_BLOCKED", f"Refusing standby downgrade on Red-Zone package '{pkg}'.")
                continue

        elif atype == "pm_grant":
            pkg = act.get("package")
            perm = act.get("permission")
            if not isinstance(pkg, str) or not VALID_PKG_RE.match(pkg):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe package name '{pkg}'.")
                continue
            if perm not in allowed_perms:
                reject(aid, "DISALLOWED_PERMISSION", f"Permission '{perm}' is not in the safe grant allowlist.")
                continue

        elif atype == "pm_uninstall_user0":
            pkg = act.get("package")
            if not isinstance(pkg, str) or not VALID_PKG_RE.match(pkg):
                reject(aid, "SHELL_INJECTION_DETECTED", f"Unsafe package name '{pkg}'.")
                continue
            if is_redzone_package(pkg, redzone):
                reject(aid, "REDZONE_BLOCKED", f"Refusing pm_uninstall_user0 on Red-Zone package '{pkg}'.")
                continue
            if not gms_ready and pkg in all_oem_stores:
                reject(
                    aid,
                    "OEM_STORE_WITHOUT_PLAYSTORE",
                    f"Refusing to uninstall OEM app store '{pkg}' while Google Play Store is not ready.",
                )
                continue
            if risk_tier != 3:
                reject(aid, "INVALID_RISK_TIER", "Community pm_uninstall_user0 actions must carry risk_tier=3.")
                continue

        if atype != "ui_step":
            if not probe or not probe.get("device"):
                reject(aid, "PROBE_REQUIRED", "No-PC mode allows UI steps only.")
                continue
            version = rom_version(probe["device"])
            if not version or act["rom_version"].casefold() != version.casefold():
                reject(aid, "ROM_MISMATCH", "Confirm the exact ROM family and major version.")
                continue
            if atype in schema["second_source_required_for"] or risk_tier == 3:
                second = act.get("second_source_url")
                if (confirmations < 2 or _validate_url(second, blocked_exts)
                        or urlparse(second).hostname == urlparse(act["source_url"]).hostname):
                    reject(aid, "SECOND_SOURCE_REQUIRED", "Check independent HTTPS evidence from two hosts.")
                    continue
            package = act.get("package")
            if atype == "pm_uninstall_user0":
                if not removal_allowed(package, probe, redzone) or package not in probe.get("debloat_candidates_installed", []):
                    reject(aid, "REMOVAL_BLOCKED", "Not an installed, eligible OEM candidate.")
                    continue
            elif atype == "settings_put":
                key = act["namespace"] + "." + act["key"]
                if (probe["device"]["os_family"] == "generic_aosp"
                        or probe.get("settings", {}).get(key) != act["original_value"]
                        or act["original_value"] not in ("0", "1") or act["value"] not in ("0", "1")
                        or act["namespace"] != "system"):
                    reject(aid, "BASELINE_MISMATCH", "Only probed binary system toggles can be changed.")
                    continue
            elif atype == "appops_set":
                if probe.get("appops_user0", {}).get(package, {}).get(act["op"]) != act["original_mode"]:
                    reject(aid, "BASELINE_MISMATCH", "AppOps does not match probe.")
                    continue
            elif atype == "standby_bucket":
                expected = {"active": 10, "working_set": 20, "frequent": 30, "rare": 40}
                if probe.get("standby_buckets", {}).get(package) != expected[act["original_bucket"]]:
                    reject(aid, "BASELINE_MISMATCH", "Standby bucket does not match probe.")
                    continue
            elif atype == "deviceidle":
                if ("doze_whitelist_user" not in probe or
                        (package in probe["doze_whitelist_user"]) != act["was_whitelisted"]):
                    reject(aid, "BASELINE_MISMATCH", "Whitelist does not match probe.")
                    continue
            elif atype == "pm_grant":
                if (not isinstance(probe.get("permissions_user0", {}).get(package, {}).get(perm), bool)
                        or perm.split(".")[-1] not in {"RECORD_AUDIO", "BLUETOOTH_CONNECT", "POST_NOTIFICATIONS"}):
                    reject(aid, "PERMISSION_UNVERIFIED", "Use built-in opt-ins for sensitive grants.")
                    continue
        seen_ids.add(aid)
        valid.append(act)

    return valid, rejected


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate community-researched actions against OWASP LLM01 and Red-Zone rules."
    )
    parser.add_argument("--in", dest="in_path", required=True, help="Candidate actions JSON path")
    parser.add_argument("--probe", help="Optional probe.json path for device/GMS context checks")
    parser.add_argument("--out", dest="out_path", required=True, help="Output validated actions JSON path")
    parser.add_argument("--today", help="Override reference date YYYY-MM-DD (for deterministic testing)")
    args = parser.parse_args(argv)

    try:
        raw_payload = json.loads(Path(args.in_path).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: Failed to read candidate actions JSON: {exc}", file=sys.stderr)
        return 2

    probe_data: Optional[dict[str, Any]] = None
    if args.probe:
        try:
            probe_data = json.loads(Path(args.probe).read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            print(f"ERROR: Failed to read probe JSON: {exc}", file=sys.stderr)
            return 2

    ref_today = dt.date.fromisoformat(args.today) if args.today else dt.date.today()
    valid, rejected = validate_actions_payload(raw_payload, probe=probe_data, today=ref_today)

    out_obj = {
        "schema_version": 1,
        "validated_at": ref_today.isoformat(),
        "actions": valid,
        "rejected": rejected,
    }
    dst = Path(args.out_path)
    dst.parent.mkdir(parents=True, exist_ok=True)
    with open(dst, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(json.dumps(out_obj, indent=2, ensure_ascii=False) + "\n")

    print(f"Validated actions written to {dst} | accepted={len(valid)} rejected={len(rejected)}")
    if len(valid) == 0 and len(rejected) > 0:
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
