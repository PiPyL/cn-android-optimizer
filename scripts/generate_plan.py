#!/usr/bin/env python3
"""Generate safety-gated optimization, 1-to-1 rollback scripts, and cross-platform Python runner.

Python 3.9+ standard library only. Supported platforms: macOS, Linux, Windows.
"""

from __future__ import annotations

import argparse
import json
import re
import shlex
import sys
from pathlib import Path
from typing import Any, Optional

SKILL_ROOT = Path(__file__).resolve().parent.parent
REDZONE_PATH = SKILL_ROOT / "references" / "safety-redzone.json"
OEM_CAP_PATH = SKILL_ROOT / "references" / "oem-capabilities.json"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate_actions import validate_actions_payload  # noqa: E402


def load_oem_capabilities() -> dict[str, Any]:
    return json.loads(OEM_CAP_PATH.read_text(encoding="utf-8"))

BUCKET_NAME_TO_VERIFY = {
    "active": "core",
    "working_set": "20",
    "frequent": "30",
    "rare": "40",
}

VALID_PKG_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)+$")
VALID_COMP_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)+/[A-Za-z0-9_.$]+$")
VALID_KEY_RE = re.compile(r"^[A-Za-z0-9_.-]+$")
VALID_PERM_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z0-9_]+)+$")
VALID_NS = {"global", "secure", "system"}

PERSONAL_ASSISTANT_PERMS = {
    "android.permission.ACCESS_FINE_LOCATION",
    "android.permission.ACCESS_COARSE_LOCATION",
    "android.permission.READ_CONTACTS",
    "android.permission.CALL_PHONE",
    "android.permission.READ_PHONE_STATE",
}

BUCKET_INT_TO_NAME = {
    10: "active",
    20: "working_set",
    30: "frequent",
    40: "rare",
    45: "restricted",
}


def load_redzone() -> dict[str, Any]:
    return json.loads(REDZONE_PATH.read_text(encoding="utf-8"))


def sanitize_comment(text: str) -> str:
    """Strip CR/LF and control characters so metadata can never break shell comments or echo lines."""
    return re.sub(r"[\r\n\x00-\x1f\x7f]+", " ", str(text or "")).strip()


def validate_package(pkg: str) -> str:
    if not VALID_PKG_RE.match(pkg):
        raise ValueError(f"INVALID_PACKAGE: Rejected unsafe package identifier '{pkg}'.")
    return pkg


def validate_component(comp: str) -> str:
    if not VALID_COMP_RE.match(comp):
        raise ValueError(f"INVALID_COMPONENT: Rejected unsafe component identifier '{comp}'.")
    return comp


def validate_setting(ns: str, key: str) -> tuple[str, str]:
    if ns not in VALID_NS:
        raise ValueError(f"INVALID_NAMESPACE: '{ns}' is not in {sorted(VALID_NS)}.")
    if not VALID_KEY_RE.match(key):
        raise ValueError(f"INVALID_SETTING_KEY: Rejected unsafe setting key '{key}'.")
    return ns, key


def validate_permission(perm: str) -> str:
    if not VALID_PERM_RE.match(perm):
        raise ValueError(f"INVALID_PERMISSION: Rejected unsafe permission '{perm}'.")
    return perm


def settings_remote_argv(action: str, ns: str, key: str, value: Optional[str] = None) -> list[str]:
    """Build remote `settings` argv, passing `--user 0` for secure/system namespaces."""
    validate_setting(ns, key)
    argv = ["settings", action]
    if ns in {"secure", "system"}:
        argv.extend(["--user", "0"])
    argv.extend([ns, key])
    if value is not None:
        argv.append(value)
    return argv


def adb_shell_cmd(*remote_argv: str) -> str:
    """Render a double-quoted `adb shell` call safe for both host bash and Android /system/bin/sh."""
    remote_line = shlex.join(remote_argv)
    return f'"${{ADB[@]}}" shell {shlex.quote(remote_line)}'


def is_redzone_package(pkg: str, os_family: str, redzone: dict[str, Any]) -> bool:
    """Return True if a package is protected across AOSP exact/prefix rules or ANY OEM list."""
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


def assert_safe_plan(
    probe: dict[str, Any],
    redzone: dict[str, Any],
    target_user: int = 0,
    uninstall_packages: Optional[list[str]] = None,
) -> None:
    """Enforce schema version and hard safety gates before generating any mutating script."""
    if not isinstance(probe.get("device"), dict) or not probe["device"].get("os_family"):
        raise ValueError("INVALID_PROBE: probe.json is missing required 'device.os_family' metadata.")

    raw_ver = probe.get("schema_version", 1)
    try:
        schema_ver = int(raw_ver)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"UNSUPPORTED_PROBE_SCHEMA: Invalid schema_version '{raw_ver}'.") from exc
    if schema_ver < 2:
        raise ValueError(
            "UNSUPPORTED_PROBE_SCHEMA: probe.json schema_version < 2 lacks appops_user0 baseline "
            "required for 1-to-1 rollback. Re-run probe.py first."
        )

    os_family = probe["device"]["os_family"]
    if os_family == "huawei_harmonyos_next":
        raise ValueError(
            "UNSUPPORTED_OS: Huawei HarmonyOS NEXT is non-AOSP and not supported by ADB scripts."
        )
    if target_user in redzone.get("protected_users", []):
        raise ValueError(
            f"PROTECTED_USER: Refusing to target protected user {target_user} (e.g. XSpace / Private Space)."
        )
    for pkg in uninstall_packages or []:
        validate_package(pkg)
        if is_redzone_package(pkg, os_family, redzone):
            raise ValueError(
                f"REDZONE_BLOCKED: Refusing destructive action on protected system package '{pkg}'."
            )


def select_doze_core_apps(
    probe: dict[str, Any],
    redzone: dict[str, Any],
    custom_keep: Optional[list[str]] = None,
    allow_large_whitelist: bool = False,
) -> tuple[list[str], list[str]]:
    """Select lean Doze whitelist within soft cap (FCM core -> banking -> messaging)."""
    warnings: list[str] = []
    cap = int(redzone.get("doze_whitelist_soft_cap", 18))
    cats = probe.get("installed_categories", {})

    if custom_keep:
        validated = [validate_package(p) for p in custom_keep]
        ordered = list(dict.fromkeys(["com.google.android.gms", "com.google.android.gsf"] + validated))
    else:
        fcm_core = cats.get("google_fcm_core")
        if fcm_core is None:
            fcm_core = [
                p
                for p in cats.get("google_core", [])
                if p in {"com.google.android.gms", "com.google.android.gsf"}
            ]
        banking_pkgs = cats.get("banking_and_payments")
        if banking_pkgs is None:
            banking_pkgs = cats.get("banking_vn", [])
        ordered = list(
            dict.fromkeys(
                fcm_core
                + banking_pkgs
                + cats.get("messaging_core", [])
            )
        )
        ordered = [validate_package(p) for p in ordered]

    if len(ordered) > cap and not allow_large_whitelist:
        trimmed = ordered[cap:]
        ordered = ordered[:cap]
        warnings.append(
            f"Doze whitelist capped at {cap} apps for standby battery health; omitted: {', '.join(trimmed)} "
            "(pass --allow-large-whitelist or --keep-apps to customize)."
        )
    elif len(ordered) > cap:
        warnings.append(
            f"Doze whitelist has {len(ordered)} apps (above recommended soft cap {cap}); monitor idle battery."
        )
    return ordered, warnings


def build_plan(
    probe: dict[str, Any],
    mode: str = "balanced",
    custom_keep: Optional[list[str]] = None,
    oem_tweaks: bool = False,
    allow_large_whitelist: bool = False,
    grant_assistant_personal_perms: bool = False,
    debloat_packages: Optional[list[str]] = None,
    debloat_safe: bool = False,
    fix_play_links: bool = False,
    fix_gps: bool = False,
    grant_morelocale2: bool = False,
    fix_voice: bool = False,
    extra_actions_payload: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """Compute a deterministic, validated, 1-to-1 reversible plan from probe.json."""
    redzone = load_redzone()
    oem_caps = load_oem_capabilities().get("oems", {})
    assert_safe_plan(probe, redzone, target_user=0)

    os_family = sanitize_comment(probe["device"]["os_family"])
    oem_cap = oem_caps.get(os_family, oem_caps.get("generic_aosp", {}))
    oem_profile = sanitize_comment(probe["device"].get("oem_profile", oem_cap.get("profile_doc", "references/oem-generic-aosp.md")))
    cloned_feature = sanitize_comment(oem_cap.get("cloned_app_feature_name", "Cloned Apps"))
    gms_status = probe.get("gms_status", "ready")
    warnings: list[str] = []
    advisories: list[str] = []

    if gms_status == "disabled_by_oem":
        dis_pkgs = ", ".join(probe.get("disabled_gms_packages", [])) or "GMS/Play Store"
        warnings.append(
            f"GMS disabled by OEM (disabled_gms_packages={dis_pkgs}). Re-enable Basic Google Services "
            "in Settings (or run `pm enable --user 0 <pkg>`) before running optimizations."
        )
    elif gms_status in {"missing_gms", "gms_only_no_playstore"}:
        warnings.append(
            f"GMS bootstrap incomplete (gms_status={gms_status}). Complete Phase 0 "
            "(enable Basic Google Services and install Google Play Store) before running optimizations."
        )

    adb_ready = probe.get("adb_write_readiness", "ready")
    if adb_ready == "security_settings_disabled":
        warnings.append(
            "Xiaomi ADB write gate disabled: enable 'USB debugging (Security settings)' in Developer Options "
            "(requires Mi Account + active SIM), otherwise `pm grant` and `settings put` will fail with SecurityException."
        )
    elif adb_ready == "permission_monitoring_blocked":
        warnings.append(
            "ColorOS ADB write gate blocked: enable 'Disable permission monitoring' in Developer Options "
            "before applying ADB scripts."
        )
    elif adb_ready == "security_exception_detected":
        warnings.append(
            f"ADB read/write returned SecurityException ({oem_cap.get('adb_prereq_note', 'check OEM Developer Options')})."
        )

    reg = probe.get("region_signals", {})
    if os_family == "oppo_coloros" and str(reg.get("oplus_region", "")).upper() == "CN":
        advisories.append(
            "ColorOS CN detected: UI Autostart may cap at 5 apps (prioritize GMS + top 4 chat/banking apps), "
            "and some CN OnePlus/realme units carry an OEM region lock that ADB cannot modify."
        )

    # Defense-in-depth: validate any community --extra-actions payload before accepting a single action
    extra_ui_steps: list[dict[str, str]] = []
    extra_settings: list[tuple[str, str, str, str]] = []
    extra_appops: list[tuple[str, str, str, str]] = []
    extra_deviceidle: list[tuple[str, str, bool]] = []
    extra_buckets: list[tuple[str, str, str]] = []
    extra_grants: dict[str, list[str]] = {}
    extra_debloat: list[str] = []

    if extra_actions_payload is not None:
        valid_extra, rejected_extra = validate_actions_payload(extra_actions_payload, probe=probe)
        if rejected_extra:
            first = rejected_extra[0]
            raise ValueError(
                f"EXTRA_ACTIONS_REJECTED: {len(rejected_extra)} action(s) failed safety validation "
                f"({first['id']}: {first['reason']}). Run validate_actions.py first."
            )
        for act in valid_extra:
            atype = act["type"]
            if atype == "ui_step":
                extra_ui_steps.append(
                    {
                        "id": act["id"],
                        "title": sanitize_comment(act["title"]),
                        "menu_path": sanitize_comment(act["menu_path"]),
                        "instruction": sanitize_comment(act["instruction"]),
                        "source_url": act["source_url"],
                    }
                )
            elif atype == "settings_put":
                extra_settings.append((act["namespace"], act["key"], act["value"], act["original_value"]))
            elif atype == "appops_set":
                extra_appops.append((act["package"], act["op"], act["mode"], act["original_mode"]))
            elif atype == "deviceidle":
                extra_deviceidle.append((act["package"], act["action"], bool(act["was_whitelisted"])))
            elif atype == "standby_bucket":
                extra_buckets.append((act["package"], act["bucket"], act["original_bucket"]))
            elif atype == "pm_grant":
                plist = extra_grants.setdefault(act["package"], [])
                if act["permission"] not in plist:
                    plist.append(act["permission"])
            elif atype == "pm_uninstall_user0":
                extra_debloat.append(act["package"])

    # Combine opt-in --debloat-safe candidates, explicit --debloat-pkgs, and validated extra debloats
    combined_debloat: list[str] = []
    if debloat_safe:
        oem_stores = set(redzone.get("oem_app_stores", {}).get(os_family, []))
        skipped_stores: list[str] = []
        for cand in probe.get("debloat_candidates_installed", []):
            if gms_status != "ready" and cand in oem_stores:
                skipped_stores.append(cand)
                continue
            combined_debloat.append(cand)
        if skipped_stores:
            warnings.append(
                f"Skipped native OEM app store ({', '.join(skipped_stores)}) in --debloat-safe because "
                "Google Play Store (com.android.vending) is not ready yet."
            )
    combined_debloat.extend(debloat_packages or [])
    combined_debloat.extend(extra_debloat)
    clean_debloat = list(dict.fromkeys(combined_debloat))
    assert_safe_plan(probe, redzone, target_user=0, uninstall_packages=clean_debloat)

    if custom_keep:
        custom_keep = [validate_package(p) for p in custom_keep]

    aa_cap = probe.get("android_auto_capability", "not_installed")
    cats = probe.get("installed_categories", {})
    orig_wl = set(probe.get("doze_whitelist_user", []))
    orig_buckets: dict[str, Optional[int]] = probe.get("standby_buckets", {})
    orig_appops: dict[str, dict[str, str]] = probe.get("appops_user0", {})
    settings = probe.get("settings", {})
    voice = probe.get("voice", {})

    do_notify = mode in {"balanced", "notifications", "all"}
    do_voice = fix_voice or (mode in {"voice", "all"})
    do_battery = mode in {"balanced", "battery", "all"}
    do_extra_car = mode == "all"
    effective_oem_tweaks = oem_tweaks or (mode == "all")

    for u in probe.get("users", []):
        if u["id"] in redzone.get("warn_users", []):
            warnings.append(
                f"Detected cloned-app user {u['id']} ({cloned_feature}: {sanitize_comment(u.get('name', ''))}). "
                "Scripts touch --user 0 only; configure Autostart & background power manually in UI for cloned apps."
            )

    declared_oem_tweaks = oem_cap.get("safe_oem_tweaks", [])
    if oem_tweaks and not declared_oem_tweaks:
        warnings.append(
            f"No verified ADB OEM-specific keys are registered for {os_family} in oem-capabilities.json; "
            f"follow the manual UI checklist in {oem_profile}."
        )

    # 1. Core Doze whitelist
    core_wl: list[str] = []
    if do_notify:
        core_wl, wl_warns = select_doze_core_apps(probe, redzone, custom_keep, allow_large_whitelist)
        warnings.extend(wl_warns)

    # Protected keep-set (protects FCM core, wearables/smartwatches, digital car keys, and --keep-apps)
    companion_protected = set(cats.get("wearables_and_car_companions", [])) | set(cats.get("car_key_companion", []))
    protected_keep = set(core_wl) | {"com.google.android.gms", "com.google.android.gsf"} | companion_protected
    if fix_gps:
        protected_keep.add("com.google.android.apps.maps")
    if custom_keep:
        protected_keep.update(custom_keep)

    if not do_voice:
        tts_mic_denied = (
            probe.get("voice_permissions_user0", {})
            .get("com.google.android.tts", {})
            .get("android.permission.RECORD_AUDIO")
            is False
        )
        if (voice.get("preferred_google_vis") and not voice.get("voice_interaction_active")) or tts_mic_denied or voice.get("recent_errors"):
            advisories.append(
                "Detected unconfigured Google Voice/Gemini or Android Auto; pass --fix-voice (or --mode voice) "
                "if you use Gemini, Google Maps voice, or Android Auto."
            )

    # 2. Voice / Gemini / Android Auto (+ opt-in personal assistant perms, + optional car perms in `--mode all`)
    voice_actions: dict[str, Any] = {
        "enabled": False,
        "role_assistant": None,
        "assistant_component": None,
        "recognition_component": None,
        "grants": {},
        "restart_tts_before_setting": False,
    }
    if do_voice:
        if os_family == "xiaomi_hyperos" and aa_cap != "system_ready":
            warnings.append(
                "HARD LIMIT (Xiaomi HyperOS CN): Android Auto lacks system projection stub (`gearhead` is not SYSTEM). "
                "ADB cannot enable Android Auto on HyperOS CN; only voice/assistant permissions on phone can be tuned."
            )
        elif aa_cap == "user_only_limited":
            warnings.append(
                "Android Auto (`gearhead`) is installed as a user app without SYSTEM flag; car projection may be blocked by ROM."
            )

        pref_vis = voice.get("preferred_google_vis")
        pref_recog = voice.get("preferred_google_recognition")
        if pref_vis:
            validate_component(pref_vis)
        if pref_recog:
            validate_component(pref_recog)

        # Core voice permissions only (strip personal assistant perms unless opt-in flag set)
        voice_perm_src = probe.get("voice_permissions_user0")
        if voice_perm_src is None:
            voice_only_pkgs = {
                "com.google.android.googlequicksearchbox",
                "com.google.android.tts",
                "com.google.android.projection.gearhead",
                "com.google.android.apps.maps",
            }
            voice_perm_src = {}
            for pkg, pmap in probe.get("permissions_user0", {}).items():
                if pkg not in voice_only_pkgs:
                    continue
                if pkg == "com.google.android.apps.maps":
                    voice_perm_src[pkg] = {
                        k: v for k, v in pmap.items() if k != "android.permission.ACCESS_BACKGROUND_LOCATION"
                    }
                elif pkg == "com.google.android.googlequicksearchbox":
                    voice_perm_src[pkg] = {
                        k: v for k, v in pmap.items() if k not in PERSONAL_ASSISTANT_PERMS
                    }
                else:
                    voice_perm_src[pkg] = dict(pmap)

        grants: dict[str, list[str]] = {}
        for pkg, pmap in voice_perm_src.items():
            validate_package(pkg)
            filtered_items = (
                ((p, g) for p, g in pmap.items() if p not in PERSONAL_ASSISTANT_PERMS)
                if pkg == "com.google.android.googlequicksearchbox" and not grant_assistant_personal_perms
                else pmap.items()
            )
            missing = [validate_permission(p) for p, granted in filtered_items if granted is False]
            if missing:
                grants[pkg] = missing

        if grant_assistant_personal_perms:
            personal_src = probe.get("personal_assistant_permissions_user0")
            if personal_src is None:
                gsa_all = probe.get("permissions_user0", {}).get("com.google.android.googlequicksearchbox", {})
                personal_src = {
                    "com.google.android.googlequicksearchbox": {
                        k: v for k, v in gsa_all.items() if k in PERSONAL_ASSISTANT_PERMS
                    }
                }
            for pkg, pmap in personal_src.items():
                validate_package(pkg)
                missing = [validate_permission(p) for p, granted in pmap.items() if granted is False]
                if missing:
                    grants.setdefault(pkg, [])
                    for m in missing:
                        if m not in grants[pkg]:
                            grants[pkg].append(m)

        if do_extra_car:
            extra_src = probe.get("extra_car_permissions_user0")
            if extra_src is None:
                companion_set = set(cats.get("wearables_and_car_companions", []))
                extra_src = {
                    k: v for k, v in probe.get("permissions_user0", {}).items() if k in companion_set
                }
                for nav_pkg in ("com.google.android.apps.maps", "com.waze"):
                    if nav_pkg in probe.get("permissions_user0", {}):
                        bg = probe["permissions_user0"][nav_pkg].get(
                            "android.permission.ACCESS_BACKGROUND_LOCATION"
                        )
                        if bg is not None:
                            extra_src[nav_pkg] = {
                                "android.permission.ACCESS_BACKGROUND_LOCATION": bg
                            }
            for pkg, pmap in extra_src.items():
                validate_package(pkg)
                missing = [validate_permission(p) for p, granted in pmap.items() if granted is False]
                if missing:
                    grants.setdefault(pkg, [])
                    for m in missing:
                        if m not in grants[pkg]:
                            grants[pkg].append(m)

        if pref_vis or pref_recog or grants:
            voice_actions["enabled"] = True
            if pref_vis:
                voice_actions["role_assistant"] = "com.google.android.googlequicksearchbox"
                voice_actions["assistant_component"] = pref_vis
            if pref_recog:
                voice_actions["recognition_component"] = pref_recog
                orig_recog = settings.get("secure.voice_recognition_service", "")
                if pref_recog.startswith("com.google.android.tts/") and (
                    "com.google.android.tts" in grants
                    or bool(voice.get("recent_errors"))
                    or orig_recog != pref_recog
                ):
                    voice_actions["restart_tts_before_setting"] = True
            voice_actions["grants"] = grants

    # 3. Battery optimization (driven by safety-redzone.json bucket_policy; excludes wearables_and_car_companions)
    battery_settings: list[tuple[str, str, str, str]] = []  # (ns, key, new_val, orig_val)
    trim_wl: list[str] = []
    rare_buckets: list[str] = []
    frequent_buckets: list[str] = []
    bucket_policy = redzone.get("bucket_policy", {})
    rare_set = set(bucket_policy.get("rare", []))
    freq_set = set(bucket_policy.get("frequent", []))

    if do_battery:
        scan_keys = ("ble_scan_always_enabled",) if fix_gps else ("wifi_scan_always_enabled", "ble_scan_always_enabled")
        for key in scan_keys:
            orig = settings.get(f"global.{key}", "")
            if orig != "0":
                battery_settings.append(("global", key, "0", orig if orig else "null"))

        trim_candidates = list(
            dict.fromkeys(cats.get("maps_and_car", []) + cats.get("heavy_background_trim", []))
        )
        for pkg in trim_candidates:
            validate_package(pkg)
            if pkg in protected_keep or is_redzone_package(pkg, os_family, redzone):
                continue
            pkg_ops = orig_appops.get(pkg, {})
            has_non_default_ops = any(v != "default" for v in pkg_ops.values())
            if pkg in orig_wl or has_non_default_ops:
                trim_wl.append(pkg)
            if pkg in rare_set:
                rare_buckets.append(pkg)
            elif pkg in freq_set:
                frequent_buckets.append(pkg)

    # 4. Safe opt-in OEM tweaks (declaratively driven by references/oem-capabilities.json)
    oem_settings: list[tuple[str, str, str, str]] = []
    if effective_oem_tweaks and declared_oem_tweaks:
        for item in declared_oem_tweaks:
            ns, key, new_val = item["ns"], item["key"], str(item["value"])
            validate_setting(ns, key)
            orig = settings.get(f"{ns}.{key}", "")
            if orig and orig != "null" and orig != new_val:
                oem_settings.append((ns, key, new_val, orig))

    # Data-driven batterystats advisories (surface top real battery drainers on THIS device)
    battery_advisories: list[dict[str, Any]] = []
    seen_batt_pkgs: set[str] = set()
    planned_trim_all = set(trim_wl) | set(rare_buckets) | set(frequent_buckets)
    for app_row in probe.get("battery", {}).get("top_apps", []):
        mah = app_row.get("mah", 0)
        if not isinstance(mah, (int, float)) or mah < 25.0:
            continue
        for pkg in app_row.get("packages", []):
            if pkg in seen_batt_pkgs or pkg in protected_keep or is_redzone_package(pkg, os_family, redzone):
                continue
            seen_batt_pkgs.add(pkg)
            battery_advisories.append(
                {
                    "package": pkg,
                    "mah": float(mah),
                    "in_doze_whitelist": pkg in orig_wl,
                    "already_planned_trim": pkg in planned_trim_all,
                }
            )

    # 5. Opt-in GPS accuracy fix (`--fix-gps`)
    gps_settings: list[tuple[str, str, str, str]] = []
    gps_grants: dict[str, list[str]] = {}
    if fix_gps:
        if settings.get("global.wifi_scan_always_enabled", "") == "0":
            gps_settings.append(("global", "wifi_scan_always_enabled", "1", "0"))
        orig_agps = settings.get("global.assisted_gps_enabled", "")
        if orig_agps != "1":
            gps_settings.append(("global", "assisted_gps_enabled", "1", orig_agps if orig_agps else "null"))
        maps_loc = probe.get("location", {}).get("maps_permissions_user0")
        if maps_loc is None:
            maps_loc = probe.get("permissions_user0", {}).get("com.google.android.apps.maps", {})
        missing_loc = [
            validate_permission(p)
            for p in ("android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION")
            if maps_loc.get(p) is False
        ]
        if missing_loc:
            gps_grants["com.google.android.apps.maps"] = missing_loc

    # 6. Opt-in Play Store App Links routing (`--fix-play-links`, or `--mode all` when GMS ready)
    play_links: dict[str, Any] = {"enabled": False, "disable_stores": [], "play_store": "com.android.vending"}
    installed_stores = [validate_package(p) for p in probe.get("installed_oem_stores", [])]
    want_play_links = fix_play_links or (mode == "all" and gms_status == "ready" and bool(installed_stores))
    if fix_play_links and gms_status != "ready":
        warnings.append(
            "Skipped --fix-play-links because Google Play Store (com.android.vending) is not installed on User 0."
        )
    elif want_play_links:
        play_links = {
            "enabled": True,
            "disable_stores": installed_stores,
            "play_store": "com.android.vending",
        }

    # 7. Opt-in MoreLocale 2 permission (`--grant-morelocale2`, or `--mode all` when installed)
    locale_grants: dict[str, list[str]] = {}
    locale_info = probe.get("locale", {})
    ml2_installed = bool(locale_info.get("morelocale2_installed", False))
    ml2_granted = locale_info.get("morelocale2_change_config_granted")
    want_ml2 = grant_morelocale2 or (mode == "all" and ml2_installed and ml2_granted is False)
    if grant_morelocale2 and not ml2_installed:
        warnings.append(
            "MoreLocale 2 (jp.co.c_miyabi.morelocales) is not installed on User 0; "
            "install it first before granting CHANGE_CONFIGURATION."
        )
    elif want_ml2 and ml2_installed and ml2_granted is not True:
        locale_grants["jp.co.c_miyabi.morelocales"] = ["android.permission.CHANGE_CONFIGURATION"]

    # Track original standby buckets and appops for 1-to-1 rollback
    bucket_touched = list(dict.fromkeys(core_wl + rare_buckets + frequent_buckets))
    rollback_buckets: dict[str, str] = {}
    for pkg in bucket_touched:
        orig_b = orig_buckets.get(pkg)
        if orig_b in BUCKET_INT_TO_NAME:
            rollback_buckets[pkg] = BUCKET_INT_TO_NAME[orig_b]

    appops_touched = list(dict.fromkeys(core_wl + trim_wl))
    rollback_appops: dict[str, dict[str, str]] = {}
    for pkg in appops_touched:
        pkg_ops = orig_appops.get(pkg, {})
        rollback_appops[pkg] = {
            "RUN_IN_BACKGROUND": pkg_ops.get("RUN_IN_BACKGROUND", "default"),
            "RUN_ANY_IN_BACKGROUND": pkg_ops.get("RUN_ANY_IN_BACKGROUND", "default"),
            "WAKE_LOCK": pkg_ops.get("WAKE_LOCK", "default"),
        }

    orig_role = sanitize_comment(probe.get("roles", {}).get("ASSISTANT", ""))
    if orig_role and not VALID_PKG_RE.match(orig_role):
        orig_role = ""

    return {
        "os_family": os_family,
        "oem_profile": oem_profile,
        "oem_status": sanitize_comment(probe["device"].get("oem_status", "fallback")),
        "model": sanitize_comment(probe["device"].get("model", "unknown")),
        "mode": mode,
        "warnings": warnings,
        "advisories": advisories,
        "battery_advisories": battery_advisories,
        "core_whitelist": core_wl,
        "newly_whitelisted": [p for p in core_wl if p not in orig_wl],
        "voice": voice_actions,
        "battery_settings": battery_settings,
        "trim_whitelist": trim_wl,
        "orig_trimmed_whitelist": [p for p in trim_wl if p in orig_wl],
        "rare_buckets": rare_buckets,
        "frequent_buckets": frequent_buckets,
        "oem_settings": oem_settings,
        "gps_settings": gps_settings,
        "gps_grants": gps_grants,
        "play_links": play_links,
        "locale_grants": locale_grants,
        "extra_ui_steps": extra_ui_steps,
        "extra_settings": extra_settings,
        "extra_appops": extra_appops,
        "extra_deviceidle": extra_deviceidle,
        "extra_buckets": extra_buckets,
        "extra_grants": extra_grants,
        "debloat_packages": clean_debloat,
        "orig_settings": settings,
        "orig_role_assistant": orig_role,
        "rollback_buckets": rollback_buckets,
        "rollback_appops": rollback_appops,
    }


def _bash_header(comment: str) -> list[str]:
    return [
        "#!/usr/bin/env bash",
        f"# {sanitize_comment(comment)}",
        "# Standard user-space ADB only (--user 0). Cross-platform LF line endings.",
        "set -euo pipefail",
        "export MSYS_NO_PATHCONV=1",
        "",
        'SERIAL="${1:-}"',
        "ADB=(adb)",
        'if [ -n "$SERIAL" ]; then ADB=(adb -s "$SERIAL"); fi',
        "",
        'STATE=$("${ADB[@]}" get-state 2>&1 | tr -d "\\r" || true)',
        'if [ "$STATE" != "device" ]; then',
        '  echo "ERROR: ADB device not ready (state=$STATE). Pass serial as arg 1 if multiple devices are attached."',
        "  exit 1",
        "fi",
        "",
        'INSTALLED=$("${ADB[@]}" shell "pm list packages --user 0" | tr -d "\\r")',
        'has_pkg() { printf "%s\\n" "$INSTALLED" | grep -Fx -- "package:${1}" >/dev/null; }',
        "",
    ]


def render_apply_script(plan: dict[str, Any]) -> str:
    lines = _bash_header(
        f"Auto-generated safe optimization script ({plan['os_family']} / {plan['model']} / mode={plan['mode']})"
    )
    lines.extend(
        [
            'SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"',
            'LOG_FILE="$SCRIPT_DIR/apply.log"',
            ': > "$LOG_FILE"',
            "OK_COUNT=0",
            "MISMATCH_COUNT=0",
            'log() { printf "%s\\n" "$*"; printf "%s\\n" "$*" >> "$LOG_FILE"; }',
            'ok() { OK_COUNT=$((OK_COUNT + 1)); log "[OK] $*"; }',
            'mismatch() { MISMATCH_COUNT=$((MISMATCH_COUNT + 1)); log "[MISMATCH] $*"; }',
            "verify_eq() {",
            '  local label="$1" expected="$2" actual="$3"',
            '  if [ "$actual" = "$expected" ]; then',
            '    ok "$label = $actual"',
            "  else",
            '    mismatch "$label: expected=$expected actual=$actual (manual UI step may be required)"',
            "  fi",
            "}",
            "verify_bucket() {",
            '  local pkg="$1" expected="$2" actual="$3"',
            '  if [ "$expected" = "core" ]; then',
            '    if [ "$actual" = "5" ] || [ "$actual" = "10" ]; then',
            '      ok "bucket $pkg = $actual"',
            "    else",
            '      mismatch "bucket $pkg: expected=5|10 actual=$actual"',
            "    fi",
            "  else",
            '    if [ "$actual" = "$expected" ]; then',
            '      ok "bucket $pkg = $actual"',
            "    else",
            '      mismatch "bucket $pkg: expected=$expected actual=$actual"',
            "    fi",
            "  fi",
            "}",
            "",
        ]
    )

    v = plan["voice"]
    if v["enabled"]:
        lines.append('log "=== 1. Voice / Gemini / Android Auto (User 0) ==="')
        for pkg, plist in v["grants"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            for perm in plist:
                lines.append("  " + adb_shell_cmd("pm", "grant", "--user", "0", pkg, perm) + " || true")
            lines.append("fi")
        if v["restart_tts_before_setting"]:
            lines.append("if has_pkg com.google.android.tts; then")
            lines.append("  " + adb_shell_cmd("am", "force-stop", "--user", "0", "com.google.android.tts") + " || true")
            lines.append("  sleep 1")
            lines.append("fi")
        if v["role_assistant"]:
            lines.append(
                adb_shell_cmd("cmd", "role", "add-role-holder", "--user", "0", "android.app.role.ASSISTANT", v["role_assistant"])
                + " || true"
            )
        if v["assistant_component"]:
            lines.append(adb_shell_cmd(*settings_remote_argv("put", "secure", "assistant", v["assistant_component"])) + " || true")
            lines.append(
                adb_shell_cmd(*settings_remote_argv("put", "secure", "voice_interaction_service", v["assistant_component"]))
                + " || true"
            )
        if v["recognition_component"]:
            lines.append(
                adb_shell_cmd(*settings_remote_argv("put", "secure", "voice_recognition_service", v["recognition_component"]))
                + " || true"
            )
        lines.append("")

    if plan["core_whitelist"]:
        lines.append(f'log "=== 2. Core Notification Whitelist ({len(plan["core_whitelist"])} apps, User 0) ==="')
        for pkg in plan["core_whitelist"]:
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            lines.append("  " + adb_shell_cmd("dumpsys", "deviceidle", "whitelist", f"+{pkg}") + " >/dev/null || true")
            lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, "RUN_IN_BACKGROUND", "allow") + " || true")
            lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, "RUN_ANY_IN_BACKGROUND", "allow") + " || true")
            lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, "WAKE_LOCK", "allow") + " || true")
            lines.append(
                "  "
                + adb_shell_cmd("am", "set-standby-bucket", "--user", "0", pkg, "active")
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "set-standby-bucket", pkg, "active")
                + " || true"
            )
            lines.append("fi")
        lines.append("")

    if plan["battery_settings"] or plan["trim_whitelist"] or plan["rare_buckets"] or plan["frequent_buckets"]:
        lines.append('log "=== 3. Battery Optimization ==="')
        for ns, key, val, _ in plan["battery_settings"]:
            lines.append(adb_shell_cmd(*settings_remote_argv("put", ns, key, val)) + " || true")
        for pkg in plan["trim_whitelist"]:
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            lines.append("  " + adb_shell_cmd("dumpsys", "deviceidle", "whitelist", f"-{pkg}") + " >/dev/null || true")
            lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, "RUN_IN_BACKGROUND", "default") + " || true")
            lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, "RUN_ANY_IN_BACKGROUND", "default") + " || true")
            lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, "WAKE_LOCK", "default") + " || true")
            lines.append("fi")
        for pkg in plan["rare_buckets"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("am", "set-standby-bucket", "--user", "0", pkg, "rare")
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "set-standby-bucket", pkg, "rare")
                + " || true; fi"
            )
        for pkg in plan["frequent_buckets"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("am", "set-standby-bucket", "--user", "0", pkg, "frequent")
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "set-standby-bucket", pkg, "frequent")
                + " || true; fi"
            )
        lines.append("")

    if plan["oem_settings"]:
        lines.append(f'log "=== 4. Verified Safe OEM Tweaks ({plan["os_family"]}) ==="')
        for ns, key, val, _ in plan["oem_settings"]:
            lines.append(adb_shell_cmd(*settings_remote_argv("put", ns, key, val)) + " || true")
        lines.append("")

    if plan["gps_settings"] or plan["gps_grants"]:
        lines.append('log "=== 5. GPS & Location Accuracy Fix (User 0) ==="')
        for ns, key, val, _ in plan["gps_settings"]:
            lines.append(adb_shell_cmd(*settings_remote_argv("put", ns, key, val)) + " || true")
        for pkg, plist in plan["gps_grants"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            for perm in plist:
                lines.append("  " + adb_shell_cmd("pm", "grant", "--user", "0", pkg, perm) + " || true")
            lines.append("fi")
        lines.append("")

    pl = plan["play_links"]
    if pl["enabled"]:
        lines.append('log "=== 6. Play Store App Links Routing (User 0) ==="')
        for store in pl["disable_stores"]:
            lines.append(
                f"if has_pkg {shlex.quote(store)}; then "
                + adb_shell_cmd("pm", "set-app-links-allowed", "--user", "0", "--package", store, "false")
                + " || true; fi"
            )
        lines.append(f"if has_pkg {shlex.quote(pl['play_store'])}; then")
        lines.append(
            "  " + adb_shell_cmd("pm", "set-app-links-allowed", "--user", "0", "--package", pl["play_store"], "true") + " || true"
        )
        lines.append("  " + adb_shell_cmd("pm", "verify-app-links", "--re-verify", pl["play_store"]) + " || true")
        lines.append("fi")
        lines.append("")

    if plan["locale_grants"]:
        lines.append('log "=== 7. MoreLocale 2 App Locale Permission (User 0) ==="')
        for pkg, plist in plan["locale_grants"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            for perm in plist:
                lines.append("  " + adb_shell_cmd("pm", "grant", "--user", "0", pkg, perm) + " || true")
            lines.append("fi")
        lines.append("")

    if plan["debloat_packages"]:
        lines.append(f'log "=== 8. Opt-In Reversible Debloat ({len(plan["debloat_packages"])} pkgs, User 0) ==="')
        for pkg in plan["debloat_packages"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("pm", "uninstall", "-k", "--user", "0", pkg)
                + " >/dev/null || true; fi"
            )
        lines.append("")

    has_extra_exec = bool(
        plan["extra_settings"]
        or plan["extra_appops"]
        or plan["extra_deviceidle"]
        or plan["extra_buckets"]
        or plan["extra_grants"]
    )
    if has_extra_exec:
        lines.append('log "=== 9. Validated Community Actions (User 0) ==="')
        for ns, key, val, _ in plan["extra_settings"]:
            lines.append(adb_shell_cmd(*settings_remote_argv("put", ns, key, val)) + " || true")
        for pkg, op, mode, _ in plan["extra_appops"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("appops", "set", "--user", "0", pkg, op, mode)
                + " || true; fi"
            )
        for pkg, dact, _ in plan["extra_deviceidle"]:
            sign = "+" if dact == "add" else "-"
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("dumpsys", "deviceidle", "whitelist", f"{sign}{pkg}")
                + " >/dev/null || true; fi"
            )
        for pkg, bname, _ in plan["extra_buckets"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("am", "set-standby-bucket", "--user", "0", pkg, bname)
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "set-standby-bucket", pkg, bname)
                + " || true; fi"
            )
        for pkg, plist in plan["extra_grants"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            for perm in plist:
                lines.append("  " + adb_shell_cmd("pm", "grant", "--user", "0", pkg, perm) + " || true")
            lines.append("fi")
        lines.append("")

    # Mode-scoped Read-Back Verification (SIGPIPE-safe draining awk, never early-exiting readers)
    lines.append('log "=== READ-BACK VERIFICATION ==="')
    if v["enabled"]:
        if v["role_assistant"]:
            cmd = adb_shell_cmd("cmd", "role", "get-role-holders", "--user", "0", "android.app.role.ASSISTANT")
            lines.append(f'verify_eq "role.ASSISTANT" {shlex.quote(v["role_assistant"])} "$({cmd} 2>/dev/null | tr -d "\\r")"')
        if v["assistant_component"]:
            for key in ("assistant", "voice_interaction_service"):
                cmd = adb_shell_cmd(*settings_remote_argv("get", "secure", key))
                lines.append(f'verify_eq "secure.{key}" {shlex.quote(v["assistant_component"])} "$({cmd} 2>/dev/null | tr -d "\\r")"')
            vi_cmd = adb_shell_cmd("dumpsys", "voiceinteraction")
            lines.append(
                f'if {vi_cmd} 2>/dev/null | awk -v target={shlex.quote(v["assistant_component"])} '
                "'NR<=60 && index($0, target){found=1} END{exit(found?0:1)}'; then "
                'ok "dumpsys voiceinteraction active"; else '
                'mismatch "dumpsys voiceinteraction not bound to expected component"; fi'
            )
        if v["recognition_component"]:
            cmd = adb_shell_cmd(*settings_remote_argv("get", "secure", "voice_recognition_service"))
            lines.append(
                f'verify_eq "secure.voice_recognition_service" {shlex.quote(v["recognition_component"])} "$({cmd} 2>/dev/null | tr -d "\\r")"'
            )
        for pkg, plist in v["grants"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            lines.append(
                f'  _P=$({adb_shell_cmd("dumpsys", "package", pkg)} 2>/dev/null | '
                "awk '/^Hidden system packages:/{done=1; f=0; next} done{next} "
                "/^[[:space:]]+User 0:/{if(seen){done=1; f=0; next} seen=1; f=1; next} "
                "f && (/^[[:space:]]+User [1-9][0-9]*:/ || /^  Package \\[/){done=1; f=0; next} f{print}')"
            )
            for perm in plist:
                lines.append(
                    f'  if printf "%s\\n" "$_P" | grep -F -- {shlex.quote(f"{perm}: granted=true")} >/dev/null; then '
                    f'ok "perm {pkg} {perm}"; else '
                    f'mismatch "perm {pkg} {perm} not granted (grant manually in UI)"; fi'
                )
            lines.append("fi")

    if plan["core_whitelist"] or plan["trim_whitelist"] or plan["extra_deviceidle"]:
        wl_cmd = adb_shell_cmd("dumpsys", "deviceidle", "whitelist")
        lines.append(f'_WL=$({wl_cmd} 2>/dev/null | tr -d "\\r")')
        for pkg in plan["core_whitelist"]:
            lines.append(
                f'if has_pkg {shlex.quote(pkg)}; then '
                f'if printf "%s\\n" "$_WL" | grep -F -- {shlex.quote(f",{pkg},")} >/dev/null; then '
                f'ok "whitelist {pkg}"; else mismatch "whitelist missing {pkg}"; fi; fi'
            )
        for pkg in plan["trim_whitelist"]:
            lines.append(
                f'if has_pkg {shlex.quote(pkg)}; then '
                f'if printf "%s\\n" "$_WL" | grep -F -- {shlex.quote(f",{pkg},")} >/dev/null; then '
                f'mismatch "still whitelisted {pkg}"; else ok "trimmed {pkg}"; fi; fi'
            )
        for pkg, dact, _ in plan["extra_deviceidle"]:
            if dact == "add":
                lines.append(
                    f'if has_pkg {shlex.quote(pkg)}; then '
                    f'if printf "%s\\n" "$_WL" | grep -F -- {shlex.quote(f",{pkg},")} >/dev/null; then '
                    f'ok "whitelist {pkg}"; else mismatch "whitelist missing {pkg}"; fi; fi'
                )
            else:
                lines.append(
                    f'if has_pkg {shlex.quote(pkg)}; then '
                    f'if printf "%s\\n" "$_WL" | grep -F -- {shlex.quote(f",{pkg},")} >/dev/null; then '
                    f'mismatch "still whitelisted {pkg}"; else ok "trimmed {pkg}"; fi; fi'
                )

    if plan["core_whitelist"] or plan["frequent_buckets"] or plan["rare_buckets"]:
        for pkg in plan["core_whitelist"]:
            bcmd = (
                adb_shell_cmd("am", "get-standby-bucket", "--user", "0", pkg)
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "get-standby-bucket", pkg)
                + " 2>/dev/null || true"
            )
            lines.append(
                f'if has_pkg {shlex.quote(pkg)}; then _B=$({bcmd}); _B=$(printf "%s" "$_B" | tr -d "\\r\\n "); '
                f'verify_bucket {shlex.quote(pkg)} core "$_B"; fi'
            )
        for expected_num, plist in (("30", plan["frequent_buckets"]), ("40", plan["rare_buckets"])):
            for pkg in plist:
                bcmd = (
                    adb_shell_cmd("am", "get-standby-bucket", "--user", "0", pkg)
                    + " 2>/dev/null || "
                    + adb_shell_cmd("am", "get-standby-bucket", pkg)
                    + " 2>/dev/null || true"
                )
                lines.append(
                    f'if has_pkg {shlex.quote(pkg)}; then _B=$({bcmd}); _B=$(printf "%s" "$_B" | tr -d "\\r\\n "); '
                    f'verify_bucket {shlex.quote(pkg)} {expected_num} "$_B"; fi'
                )

    for ns, key, val, _ in plan["battery_settings"] + plan["oem_settings"] + plan["gps_settings"] + plan["extra_settings"]:
        cmd = adb_shell_cmd(*settings_remote_argv("get", ns, key))
        lines.append(f'verify_eq "{ns}.{key}" {shlex.quote(val)} "$({cmd} 2>/dev/null | tr -d "\\r")"')

    for pkg, op, mode, _ in plan["extra_appops"]:
        ao_cmd = adb_shell_cmd("appops", "get", "--user", "0", pkg, op)
        lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
        lines.append(f'  _AO=$({ao_cmd} 2>/dev/null | tr -d "\\r")')
        lines.append(
            f'  if printf "%s\\n" "$_AO" | grep -Ei -- {shlex.quote(f"({op}|Uid mode):[[:space:]]*{mode}")} >/dev/null; then '
            f'ok "appops {pkg} {op} = {mode}"; else '
            f'mismatch "appops {pkg} {op}: expected={mode} actual=$_AO"; fi'
        )
        lines.append("fi")

    for pkg, bname, _ in plan["extra_buckets"]:
        exp_b = BUCKET_NAME_TO_VERIFY[bname]
        bcmd = (
            adb_shell_cmd("am", "get-standby-bucket", "--user", "0", pkg)
            + " 2>/dev/null || "
            + adb_shell_cmd("am", "get-standby-bucket", pkg)
            + " 2>/dev/null || true"
        )
        lines.append(
            f'if has_pkg {shlex.quote(pkg)}; then _B=$({bcmd}); _B=$(printf "%s" "$_B" | tr -d "\\r\\n "); '
            f'verify_bucket {shlex.quote(pkg)} {exp_b} "$_B"; fi'
        )

    for pkg, plist in plan["extra_grants"].items():
        lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
        lines.append(
            f'  _EP=$({adb_shell_cmd("dumpsys", "package", pkg)} 2>/dev/null | '
            "awk '/^Hidden system packages:/{done=1; next} done{next} {print}')"
        )
        for perm in plist:
            lines.append(
                f'  if printf "%s\\n" "$_EP" | grep -F -- {shlex.quote(f"{perm}: granted=true")} >/dev/null; then '
                f'ok "perm {pkg} {perm}"; else '
                f'mismatch "perm {pkg} {perm} not granted"; fi'
            )
        lines.append("fi")

    for pkg, plist in plan["gps_grants"].items():
        lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
        lines.append(
            f'  _GP=$({adb_shell_cmd("dumpsys", "package", pkg)} 2>/dev/null | '
            "awk '/^Hidden system packages:/{done=1; f=0; next} done{next} "
            "/^[[:space:]]+User 0:/{if(seen){done=1; f=0; next} seen=1; f=1; next} "
            "f && (/^[[:space:]]+User [1-9][0-9]*:/ || /^  Package \\[/){done=1; f=0; next} f{print}')"
        )
        for perm in plist:
            lines.append(
                f'  if printf "%s\\n" "$_GP" | grep -F -- {shlex.quote(f"{perm}: granted=true")} >/dev/null; then '
                f'ok "perm {pkg} {perm}"; else '
                f'mismatch "perm {pkg} {perm} not granted (grant manually in UI)"; fi'
            )
        lines.append("fi")

    if pl["enabled"]:
        lines.append(f"if has_pkg {shlex.quote(pl['play_store'])}; then")
        get_links_cmd = adb_shell_cmd("pm", "get-app-links", "--user", "0", pl["play_store"])
        lines.append(
            f'  if {get_links_cmd} 2>/dev/null | awk -v p={shlex.quote(pl["play_store"])} '
            "'index($0, p){found=1} END{exit(found?0:1)}'; then "
            f'ok "play_links {pl["play_store"]} configured"; else '
            f'mismatch "play_links {pl["play_store"]} verification failed"; fi'
        )
        resolve_cmd = adb_shell_cmd(
            "cmd", "package", "resolve-activity", "--brief", "--user", "0",
            "-a", "android.intent.action.VIEW", "-d", "market://details?id=com.whatsapp",
        )
        lines.append(f'  _MH=$({resolve_cmd} 2>/dev/null | tr -d "\\r" | tail -n 1 || true)')
        lines.append('  log "[INFO] market:// handler = ${_MH:-unknown} (clear OEM store Open by default in UI if still hijacked)"')
        lines.append("fi")

    for pkg, plist in plan["locale_grants"].items():
        lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
        lines.append(
            f'  _LP=$({adb_shell_cmd("dumpsys", "package", pkg)} 2>/dev/null | '
            "awk '/^Hidden system packages:/{done=1; next} done{next} {print}')"
        )
        for perm in plist:
            lines.append(
                f'  if printf "%s\\n" "$_LP" | grep -F -- {shlex.quote(f"{perm}: granted=true")} >/dev/null; then '
                f'ok "perm {pkg} {perm}"; else '
                f'mismatch "perm {pkg} {perm} not granted"; fi'
            )
        lines.append("fi")

    if plan["debloat_packages"]:
        lines.append('_INST_AFTER=$("${ADB[@]}" shell "pm list packages --user 0" | tr -d "\\r")')
        for pkg in plan["debloat_packages"]:
            lines.append(
                f'if has_pkg {shlex.quote(pkg)}; then '
                f'if printf "%s\\n" "$_INST_AFTER" | grep -Fx -- {shlex.quote(f"package:{pkg}")} >/dev/null; then '
                f'mismatch "still installed {pkg}"; else ok "debloated {pkg}"; fi; fi'
            )

    lines.extend(
        [
            'log "=== SUMMARY: ${OK_COUNT} OK / ${MISMATCH_COUNT} MISMATCH (log: $LOG_FILE) ==="',
            'log "=== DONE: Unplug USB cable and turn OFF USB Debugging & Developer Options (Banking/Digital-ID safety) ==="',
            'if [ "$MISMATCH_COUNT" -gt 0 ]; then exit 3; fi',
            "",
        ]
    )
    return "\n".join(lines)


def _restore_setting_bash(ns: str, key: str, orig_val: str) -> str:
    if orig_val == "null":
        return adb_shell_cmd(*settings_remote_argv("delete", ns, key)) + " || true"
    return adb_shell_cmd(*settings_remote_argv("put", ns, key, orig_val)) + " || true"


def render_rollback_script(plan: dict[str, Any]) -> str:
    orig = plan["orig_settings"]
    lines = _bash_header(f"1-to-1 Rollback script for {plan['os_family']} / {plan['model']}")

    v = plan["voice"]
    if v["enabled"]:
        lines.append('echo "=== 1. Restore Assistant & Voice settings ==="')
        if v["role_assistant"] and plan["orig_role_assistant"] != v["role_assistant"]:
            lines.append(
                adb_shell_cmd("cmd", "role", "remove-role-holder", "--user", "0", "android.app.role.ASSISTANT", v["role_assistant"])
                + " || true"
            )
            if plan["orig_role_assistant"]:
                lines.append(
                    adb_shell_cmd("cmd", "role", "add-role-holder", "--user", "0", "android.app.role.ASSISTANT", plan["orig_role_assistant"])
                    + " || true"
                )
        if v["assistant_component"]:
            for key in ("assistant", "voice_interaction_service"):
                lines.append(_restore_setting_bash("secure", key, orig.get(f"secure.{key}", "null")))
        if v["recognition_component"]:
            lines.append(
                _restore_setting_bash("secure", "voice_recognition_service", orig.get("secure.voice_recognition_service", "null"))
            )
        for pkg, plist in v["grants"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            for perm in plist:
                lines.append("  " + adb_shell_cmd("pm", "revoke", "--user", "0", pkg, perm) + " || true")
            lines.append("fi")
        lines.append("")

    if plan["newly_whitelisted"] or plan["orig_trimmed_whitelist"] or plan["rollback_appops"]:
        lines.append('echo "=== 2. Restore Doze whitelist & original AppOps ==="')
        for pkg in plan["newly_whitelisted"]:
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then {adb_shell_cmd('dumpsys', 'deviceidle', 'whitelist', f'-{pkg}')} >/dev/null || true; fi")
        for pkg in plan["orig_trimmed_whitelist"]:
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then {adb_shell_cmd('dumpsys', 'deviceidle', 'whitelist', f'+{pkg}')} >/dev/null || true; fi")
        for pkg, ops in plan["rollback_appops"].items():
            lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
            for op_name, mode in ops.items():
                lines.append("  " + adb_shell_cmd("appops", "set", "--user", "0", pkg, op_name, mode) + " || true")
            lines.append("fi")
        lines.append("")

    if plan["rollback_buckets"]:
        lines.append('echo "=== 3. Restore original Standby Buckets ==="')
        for pkg, bname in plan["rollback_buckets"].items():
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("am", "set-standby-bucket", "--user", "0", pkg, bname)
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "set-standby-bucket", pkg, bname)
                + " || true; fi"
            )
        lines.append("")

    all_settings = plan["battery_settings"] + plan["oem_settings"] + plan["gps_settings"] + plan["extra_settings"]
    if all_settings:
        lines.append('echo "=== 4. Restore System/Global Settings ==="')
        for ns, key, _, orig_val in all_settings:
            lines.append(_restore_setting_bash(ns, key, orig_val))
        lines.append("")

    if plan["gps_grants"] or plan["locale_grants"] or plan["extra_grants"]:
        lines.append('echo "=== 5. Revoke GPS / Locale / Extra Permissions ==="')
        for grant_map in (plan["gps_grants"], plan["locale_grants"], plan["extra_grants"]):
            for pkg, plist in grant_map.items():
                lines.append(f"if has_pkg {shlex.quote(pkg)}; then")
                for perm in plist:
                    lines.append("  " + adb_shell_cmd("pm", "revoke", "--user", "0", pkg, perm) + " || true")
                lines.append("fi")
        lines.append("")

    if plan["extra_appops"] or plan["extra_deviceidle"] or plan["extra_buckets"]:
        lines.append('echo "=== 5b. Restore Extra Community AppOps / Doze / Buckets ==="')
        for pkg, dact, was_wl in plan["extra_deviceidle"]:
            if was_wl and dact == "remove":
                lines.append(
                    f"if has_pkg {shlex.quote(pkg)}; then "
                    + adb_shell_cmd("dumpsys", "deviceidle", "whitelist", f"+{pkg}")
                    + " >/dev/null || true; fi"
                )
            elif (not was_wl) and dact == "add":
                lines.append(
                    f"if has_pkg {shlex.quote(pkg)}; then "
                    + adb_shell_cmd("dumpsys", "deviceidle", "whitelist", f"-{pkg}")
                    + " >/dev/null || true; fi"
                )
        for pkg, op, _, orig_mode in plan["extra_appops"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("appops", "set", "--user", "0", pkg, op, orig_mode)
                + " || true; fi"
            )
        for pkg, _, orig_b in plan["extra_buckets"]:
            lines.append(
                f"if has_pkg {shlex.quote(pkg)}; then "
                + adb_shell_cmd("am", "set-standby-bucket", "--user", "0", pkg, orig_b)
                + " 2>/dev/null || "
                + adb_shell_cmd("am", "set-standby-bucket", pkg, orig_b)
                + " || true; fi"
            )
        lines.append("")

    if plan["play_links"]["enabled"] and plan["play_links"]["disable_stores"]:
        lines.append('echo "=== 6. Restore OEM App Store Links ==="')
        for store in plan["play_links"]["disable_stores"]:
            lines.append(
                f"if has_pkg {shlex.quote(store)}; then "
                + adb_shell_cmd("pm", "set-app-links-allowed", "--user", "0", "--package", store, "true")
                + " || true; fi"
            )
        lines.append("")

    if plan["debloat_packages"]:
        lines.append('echo "=== 7. Reinstall User-0 Debloated Packages ==="')
        for pkg in plan["debloat_packages"]:
            lines.append(adb_shell_cmd("cmd", "package", "install-existing", "--user", "0", pkg) + " || true")
        lines.append("")

    lines.append('echo "=== ROLLBACK COMPLETE ==="')
    lines.append("")
    return "\n".join(lines)


def render_python_runner(plan: dict[str, Any]) -> str:
    """Emit a zero-dependency cross-platform Python runner with full Read-Back parity."""
    plan_json = json.dumps(plan, indent=2, ensure_ascii=False)
    return f'''#!/usr/bin/env python3
"""Cross-platform native runner (Windows PowerShell / macOS / Linux) for apply & rollback.

Usage:
  python run_plan.py apply [SERIAL]
  python run_plan.py rollback [SERIAL]
"""

from __future__ import annotations

import json
import re
import shlex
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, Optional

PLAN: dict[str, Any] = json.loads({repr(plan_json)})


def run_adb(serial: Optional[str], *args: str) -> tuple[int, str, str]:
    cmd = [shutil.which("adb") or "adb"]
    if serial:
        cmd.extend(["-s", serial])
    cmd.extend(args)
    p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, p.stdout.replace("\\r", ""), p.stderr.replace("\\r", "")


def adb_shell(serial: Optional[str], *remote_argv: str) -> tuple[int, str, str]:
    return run_adb(serial, "shell", shlex.join(remote_argv))


def settings_argv(action: str, ns: str, key: str, value: Optional[str] = None) -> list[str]:
    argv = ["settings", action]
    if ns in ("secure", "system"):
        argv.extend(["--user", "0"])
    argv.extend([ns, key])
    if value is not None:
        argv.append(value)
    return argv


def list_installed_u0(serial: Optional[str]) -> set[str]:
    _, pkg_out, _ = adb_shell(serial, "pm", "list", "packages", "--user", "0")
    return {{line.split("package:", 1)[1].strip() for line in pkg_out.splitlines() if line.startswith("package:")}}


def check_device(serial: Optional[str]) -> set[str]:
    if not shutil.which("adb"):
        raise RuntimeError("`adb` not found in PATH.")
    rc, out, err = run_adb(serial, "get-state")
    state = (out or err).strip()
    if rc != 0 or state != "device":
        raise RuntimeError(f"ADB device not ready (state={{state}}). Pass serial if multiple devices attached.")
    return list_installed_u0(serial)


def parse_user0_perm_granted(dumpsys_text: str, perm: str) -> bool:
    in_u0 = False
    seen_u0 = False
    for line in dumpsys_text.splitlines():
        stripped = line.strip()
        if stripped.startswith("Hidden system packages:"):
            break
        if re.match(r"^\\s+User 0:", line):
            if seen_u0:
                break
            seen_u0 = True
            in_u0 = True
            continue
        if in_u0 and (re.match(r"^\\s+User [1-9]\\d*:", line) or stripped.startswith("Package [")):
            break
        if in_u0 and stripped.startswith(f"{{perm}}:") and "granted=" in stripped:
            return "granted=true" in stripped
    return False


def parse_perm_before_hidden(dumpsys_text: str, perm: str) -> bool:
    if parse_user0_perm_granted(dumpsys_text, perm):
        return True
    for line in dumpsys_text.splitlines():
        stripped = line.strip()
        if stripped.startswith("Hidden system packages:"):
            break
        if stripped.startswith(f"{{perm}}:") and "granted=" in stripped:
            return "granted=true" in stripped
    return False


def get_standby_bucket(serial: Optional[str], pkg: str) -> str:
    rc, out, _ = adb_shell(serial, "am", "get-standby-bucket", "--user", "0", pkg)
    val = out.strip()
    if rc != 0 or not val.isdigit():
        _, out2, _ = adb_shell(serial, "am", "get-standby-bucket", pkg)
        val = out2.strip()
    return val


def do_apply(serial: Optional[str]) -> int:
    installed = check_device(serial)
    log_path = Path(__file__).resolve().parent / "apply.log"
    ok_count = 0
    mismatch_count = 0

    with open(log_path, "w", encoding="utf-8", newline="\\n") as log_fh:
        def log(msg: str) -> None:
            print(msg)
            log_fh.write(msg + "\\n")

        def ok(msg: str) -> None:
            nonlocal ok_count
            ok_count += 1
            log(f"[OK] {{msg}}")

        def mismatch(msg: str) -> None:
            nonlocal mismatch_count
            mismatch_count += 1
            log(f"[MISMATCH] {{msg}}")

        def verify_eq(label: str, expected: str, actual: str) -> None:
            actual_clean = actual.strip()
            if actual_clean == expected:
                ok(f"{{label}} = {{actual_clean}}")
            else:
                mismatch(f"{{label}}: expected={{expected}} actual={{actual_clean}} (manual UI step may be required)")

        def verify_bucket(pkg: str, expected: str, actual: str) -> None:
            if expected == "core":
                if actual in ("5", "10"):
                    ok(f"bucket {{pkg}} = {{actual}}")
                else:
                    mismatch(f"bucket {{pkg}}: expected=5|10 actual={{actual}}")
            else:
                if actual == expected:
                    ok(f"bucket {{pkg}} = {{actual}}")
                else:
                    mismatch(f"bucket {{pkg}}: expected={{expected}} actual={{actual}}")

        v = PLAN["voice"]
        if v["enabled"]:
            log("=== 1. Voice / Gemini / Android Auto (User 0) ===")
            for pkg, plist in v["grants"].items():
                if pkg in installed:
                    for perm in plist:
                        adb_shell(serial, "pm", "grant", "--user", "0", pkg, perm)
            if v["restart_tts_before_setting"] and "com.google.android.tts" in installed:
                adb_shell(serial, "am", "force-stop", "--user", "0", "com.google.android.tts")
                time.sleep(1)
            if v["role_assistant"]:
                adb_shell(serial, "cmd", "role", "add-role-holder", "--user", "0", "android.app.role.ASSISTANT", v["role_assistant"])
            if v["assistant_component"]:
                adb_shell(serial, *settings_argv("put", "secure", "assistant", v["assistant_component"]))
                adb_shell(serial, *settings_argv("put", "secure", "voice_interaction_service", v["assistant_component"]))
            if v["recognition_component"]:
                adb_shell(serial, *settings_argv("put", "secure", "voice_recognition_service", v["recognition_component"]))

        if PLAN["core_whitelist"]:
            log(f"=== 2. Core Notification Whitelist ({{len(PLAN['core_whitelist'])}} apps, User 0) ===")
            for pkg in PLAN["core_whitelist"]:
                if pkg not in installed:
                    continue
                adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"+{{pkg}}")
                for op in ("RUN_IN_BACKGROUND", "RUN_ANY_IN_BACKGROUND", "WAKE_LOCK"):
                    adb_shell(serial, "appops", "set", "--user", "0", pkg, op, "allow")
                rc, _, _ = adb_shell(serial, "am", "set-standby-bucket", "--user", "0", pkg, "active")
                if rc != 0:
                    adb_shell(serial, "am", "set-standby-bucket", pkg, "active")

        if PLAN["battery_settings"] or PLAN["trim_whitelist"] or PLAN["rare_buckets"] or PLAN["frequent_buckets"]:
            log("=== 3. Battery Optimization ===")
            for ns, key, val, _ in PLAN["battery_settings"]:
                adb_shell(serial, *settings_argv("put", ns, key, val))
            for pkg in PLAN["trim_whitelist"]:
                if pkg not in installed:
                    continue
                adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"-{{pkg}}")
                for op in ("RUN_IN_BACKGROUND", "RUN_ANY_IN_BACKGROUND", "WAKE_LOCK"):
                    adb_shell(serial, "appops", "set", "--user", "0", pkg, op, "default")
            for bname, plist in (("rare", PLAN["rare_buckets"]), ("frequent", PLAN["frequent_buckets"])):
                for pkg in plist:
                    if pkg not in installed:
                        continue
                    rc, _, _ = adb_shell(serial, "am", "set-standby-bucket", "--user", "0", pkg, bname)
                    if rc != 0:
                        adb_shell(serial, "am", "set-standby-bucket", pkg, bname)

        if PLAN["oem_settings"]:
            log("=== 4. Verified Safe OEM Tweaks ===")
            for ns, key, val, _ in PLAN["oem_settings"]:
                adb_shell(serial, *settings_argv("put", ns, key, val))

        if PLAN.get("gps_settings") or PLAN.get("gps_grants"):
            log("=== 5. GPS & Location Accuracy Fix (User 0) ===")
            for ns, key, val, _ in PLAN.get("gps_settings", []):
                adb_shell(serial, *settings_argv("put", ns, key, val))
            for pkg, plist in PLAN.get("gps_grants", {{}}).items():
                if pkg in installed:
                    for perm in plist:
                        adb_shell(serial, "pm", "grant", "--user", "0", pkg, perm)

        pl = PLAN.get("play_links", {{"enabled": False}})
        if pl.get("enabled"):
            log("=== 6. Play Store App Links Routing (User 0) ===")
            for store in pl.get("disable_stores", []):
                if store in installed:
                    adb_shell(serial, "pm", "set-app-links-allowed", "--user", "0", "--package", store, "false")
            if pl.get("play_store") in installed:
                adb_shell(serial, "pm", "set-app-links-allowed", "--user", "0", "--package", pl["play_store"], "true")
                adb_shell(serial, "pm", "verify-app-links", "--re-verify", pl["play_store"])

        if PLAN.get("locale_grants"):
            log("=== 7. MoreLocale 2 App Locale Permission (User 0) ===")
            for pkg, plist in PLAN["locale_grants"].items():
                if pkg in installed:
                    for perm in plist:
                        adb_shell(serial, "pm", "grant", "--user", "0", pkg, perm)

        if PLAN.get("debloat_packages"):
            log(f"=== 8. Opt-In Reversible Debloat ({{len(PLAN['debloat_packages'])}} pkgs, User 0) ===")
            for pkg in PLAN["debloat_packages"]:
                if pkg in installed:
                    adb_shell(serial, "pm", "uninstall", "-k", "--user", "0", pkg)

        if any(PLAN.get(k) for k in ("extra_settings", "extra_appops", "extra_deviceidle", "extra_buckets", "extra_grants")):
            log("=== 9. Validated Community Actions (User 0) ===")
            for ns, key, val, _ in PLAN.get("extra_settings", []):
                adb_shell(serial, *settings_argv("put", ns, key, val))
            for pkg, op, mode, _ in PLAN.get("extra_appops", []):
                if pkg in installed:
                    adb_shell(serial, "appops", "set", "--user", "0", pkg, op, mode)
            for pkg, dact, _ in PLAN.get("extra_deviceidle", []):
                if pkg in installed:
                    sign = "+" if dact == "add" else "-"
                    adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"{{sign}}{{pkg}}")
            for pkg, bname, _ in PLAN.get("extra_buckets", []):
                if pkg in installed:
                    rc, _, _ = adb_shell(serial, "am", "set-standby-bucket", "--user", "0", pkg, bname)
                    if rc != 0:
                        adb_shell(serial, "am", "set-standby-bucket", pkg, bname)
            for pkg, plist in PLAN.get("extra_grants", {{}}).items():
                if pkg in installed:
                    for perm in plist:
                        adb_shell(serial, "pm", "grant", "--user", "0", pkg, perm)

        log("=== READ-BACK VERIFICATION ===")
        if v["enabled"]:
            if v["role_assistant"]:
                _, actual, _ = adb_shell(serial, "cmd", "role", "get-role-holders", "--user", "0", "android.app.role.ASSISTANT")
                verify_eq("role.ASSISTANT", v["role_assistant"], actual)
            if v["assistant_component"]:
                for key in ("assistant", "voice_interaction_service"):
                    _, actual, _ = adb_shell(serial, *settings_argv("get", "secure", key))
                    verify_eq(f"secure.{{key}}", v["assistant_component"], actual)
                _, vi_out, _ = adb_shell(serial, "dumpsys", "voiceinteraction")
                head_vi = "\\n".join(vi_out.splitlines()[:60])
                if v["assistant_component"] in head_vi:
                    ok("dumpsys voiceinteraction active")
                else:
                    mismatch("dumpsys voiceinteraction not bound to expected component")
            if v["recognition_component"]:
                _, actual, _ = adb_shell(serial, *settings_argv("get", "secure", "voice_recognition_service"))
                verify_eq("secure.voice_recognition_service", v["recognition_component"], actual)
            for pkg, plist in v["grants"].items():
                if pkg not in installed:
                    continue
                _, pkg_dump, _ = adb_shell(serial, "dumpsys", "package", pkg)
                for perm in plist:
                    if parse_user0_perm_granted(pkg_dump, perm):
                        ok(f"perm {{pkg}} {{perm}}")
                    else:
                        mismatch(f"perm {{pkg}} {{perm}} not granted (grant manually in UI)")

        if PLAN["core_whitelist"] or PLAN["trim_whitelist"] or PLAN.get("extra_deviceidle"):
            _, wl_out, _ = adb_shell(serial, "dumpsys", "deviceidle", "whitelist")
            for pkg in PLAN["core_whitelist"]:
                if pkg not in installed:
                    continue
                if f",{{pkg}}," in wl_out:
                    ok(f"whitelist {{pkg}}")
                else:
                    mismatch(f"whitelist missing {{pkg}}")
            for pkg in PLAN["trim_whitelist"]:
                if pkg not in installed:
                    continue
                if f",{{pkg}}," in wl_out:
                    mismatch(f"still whitelisted {{pkg}}")
                else:
                    ok(f"trimmed {{pkg}}")
            for pkg, dact, _ in PLAN.get("extra_deviceidle", []):
                if pkg not in installed:
                    continue
                if dact == "add":
                    if f",{{pkg}}," in wl_out:
                        ok(f"whitelist {{pkg}}")
                    else:
                        mismatch(f"whitelist missing {{pkg}}")
                else:
                    if f",{{pkg}}," in wl_out:
                        mismatch(f"still whitelisted {{pkg}}")
                    else:
                        ok(f"trimmed {{pkg}}")

        for pkg in PLAN["core_whitelist"]:
            if pkg in installed:
                verify_bucket(pkg, "core", get_standby_bucket(serial, pkg))
        for expected_num, plist in (("30", PLAN["frequent_buckets"]), ("40", PLAN["rare_buckets"])):
            for pkg in plist:
                if pkg in installed:
                    verify_bucket(pkg, expected_num, get_standby_bucket(serial, pkg))

        for ns, key, val, _ in PLAN["battery_settings"] + PLAN["oem_settings"] + PLAN.get("gps_settings", []) + PLAN.get("extra_settings", []):
            _, actual, _ = adb_shell(serial, *settings_argv("get", ns, key))
            verify_eq(f"{{ns}}.{{key}}", val, actual)

        bmap_verify = {{"active": "core", "working_set": "20", "frequent": "30", "rare": "40"}}
        for pkg, op, mode, _ in PLAN.get("extra_appops", []):
            if pkg not in installed:
                continue
            _, ao_out, _ = adb_shell(serial, "appops", "get", "--user", "0", pkg, op)
            if re.search(rf"(?i)(?:{{op}}|Uid mode):\\s*{{mode}}\\b", ao_out):
                ok(f"appops {{pkg}} {{op}} = {{mode}}")
            else:
                mismatch(f"appops {{pkg}} {{op}}: expected={{mode}} actual={{ao_out.strip()}}")

        for pkg, bname, _ in PLAN.get("extra_buckets", []):
            if pkg in installed:
                verify_bucket(pkg, bmap_verify[bname], get_standby_bucket(serial, pkg))

        for pkg, plist in PLAN.get("extra_grants", {{}}).items():
            if pkg not in installed:
                continue
            _, pkg_dump, _ = adb_shell(serial, "dumpsys", "package", pkg)
            for perm in plist:
                if parse_perm_before_hidden(pkg_dump, perm):
                    ok(f"perm {{pkg}} {{perm}}")
                else:
                    mismatch(f"perm {{pkg}} {{perm}} not granted")

        for pkg, plist in PLAN.get("gps_grants", {{}}).items():
            if pkg not in installed:
                continue
            _, pkg_dump, _ = adb_shell(serial, "dumpsys", "package", pkg)
            for perm in plist:
                if parse_user0_perm_granted(pkg_dump, perm):
                    ok(f"perm {{pkg}} {{perm}}")
                else:
                    mismatch(f"perm {{pkg}} {{perm}} not granted (grant manually in UI)")

        if pl.get("enabled") and pl.get("play_store") in installed:
            _, links_out, _ = adb_shell(serial, "pm", "get-app-links", "--user", "0", pl["play_store"])
            if pl["play_store"] in links_out:
                ok(f"play_links {{pl['play_store']}} configured")
            else:
                mismatch(f"play_links {{pl['play_store']}} verification failed")
            _, mh_out, _ = adb_shell(
                serial,
                "cmd", "package", "resolve-activity", "--brief", "--user", "0",
                "-a", "android.intent.action.VIEW", "-d", "market://details?id=com.whatsapp",
            )
            mh_line = next((ln.strip() for ln in reversed(mh_out.splitlines()) if ln.strip()), "unknown")
            log(f"[INFO] market:// handler = {{mh_line}} (clear OEM store Open by default in UI if still hijacked)")

        for pkg, plist in PLAN.get("locale_grants", {{}}).items():
            if pkg not in installed:
                continue
            _, pkg_dump, _ = adb_shell(serial, "dumpsys", "package", pkg)
            for perm in plist:
                if parse_perm_before_hidden(pkg_dump, perm):
                    ok(f"perm {{pkg}} {{perm}}")
                else:
                    mismatch(f"perm {{pkg}} {{perm}} not granted")

        if PLAN.get("debloat_packages"):
            installed_after = list_installed_u0(serial)
            for pkg in PLAN["debloat_packages"]:
                if pkg not in installed:
                    continue
                if pkg in installed_after:
                    mismatch(f"still installed {{pkg}}")
                else:
                    ok(f"debloated {{pkg}}")

        log(f"=== SUMMARY: {{ok_count}} OK / {{mismatch_count}} MISMATCH (log: {{log_path}}) ===")
        log("=== DONE: Unplug USB cable and turn OFF USB Debugging & Developer Options (Banking/Digital-ID safety) ===")

    return 3 if mismatch_count > 0 else 0


def do_rollback(serial: Optional[str]) -> int:
    installed = check_device(serial)
    orig = PLAN["orig_settings"]
    v = PLAN["voice"]

    def restore_setting(ns: str, key: str, oval: str) -> None:
        if oval == "null":
            adb_shell(serial, *settings_argv("delete", ns, key))
        else:
            adb_shell(serial, *settings_argv("put", ns, key, oval))

    if v["enabled"]:
        print("=== 1. Restore Assistant & Voice settings ===")
        if v["role_assistant"] and PLAN["orig_role_assistant"] != v["role_assistant"]:
            adb_shell(serial, "cmd", "role", "remove-role-holder", "--user", "0", "android.app.role.ASSISTANT", v["role_assistant"])
            if PLAN["orig_role_assistant"]:
                adb_shell(serial, "cmd", "role", "add-role-holder", "--user", "0", "android.app.role.ASSISTANT", PLAN["orig_role_assistant"])
        if v["assistant_component"]:
            for key in ("assistant", "voice_interaction_service"):
                restore_setting("secure", key, orig.get(f"secure.{{key}}", "null"))
        if v["recognition_component"]:
            restore_setting("secure", "voice_recognition_service", orig.get("secure.voice_recognition_service", "null"))
        for pkg, plist in v["grants"].items():
            if pkg in installed:
                for perm in plist:
                    adb_shell(serial, "pm", "revoke", "--user", "0", pkg, perm)

    print("=== 2. Restore Doze whitelist, AppOps & Standby Buckets ===")
    for pkg in PLAN["newly_whitelisted"]:
        if pkg in installed:
            adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"-{{pkg}}")
    for pkg in PLAN["orig_trimmed_whitelist"]:
        if pkg in installed:
            adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"+{{pkg}}")
    for pkg, ops in PLAN["rollback_appops"].items():
        if pkg in installed:
            for op_name, mode in ops.items():
                adb_shell(serial, "appops", "set", "--user", "0", pkg, op_name, mode)
    for pkg, bname in PLAN["rollback_buckets"].items():
        if pkg in installed:
            rc, _, _ = adb_shell(serial, "am", "set-standby-bucket", "--user", "0", pkg, bname)
            if rc != 0:
                adb_shell(serial, "am", "set-standby-bucket", pkg, bname)

    for ns, key, _, oval in PLAN["battery_settings"] + PLAN["oem_settings"] + PLAN.get("gps_settings", []) + PLAN.get("extra_settings", []):
        restore_setting(ns, key, oval)

    for grant_map in (PLAN.get("gps_grants", {{}}), PLAN.get("locale_grants", {{}}), PLAN.get("extra_grants", {{}})):
        for pkg, plist in grant_map.items():
            if pkg in installed:
                for perm in plist:
                    adb_shell(serial, "pm", "revoke", "--user", "0", pkg, perm)

    for pkg, dact, was_wl in PLAN.get("extra_deviceidle", []):
        if pkg not in installed:
            continue
        if was_wl and dact == "remove":
            adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"+{{pkg}}")
        elif (not was_wl) and dact == "add":
            adb_shell(serial, "dumpsys", "deviceidle", "whitelist", f"-{{pkg}}")

    for pkg, op, _, orig_mode in PLAN.get("extra_appops", []):
        if pkg in installed:
            adb_shell(serial, "appops", "set", "--user", "0", pkg, op, orig_mode)

    for pkg, _, orig_b in PLAN.get("extra_buckets", []):
        if pkg in installed:
            rc, _, _ = adb_shell(serial, "am", "set-standby-bucket", "--user", "0", pkg, orig_b)
            if rc != 0:
                adb_shell(serial, "am", "set-standby-bucket", pkg, orig_b)

    pl = PLAN.get("play_links", {{"enabled": False}})
    if pl.get("enabled"):
        for store in pl.get("disable_stores", []):
            if store in installed:
                adb_shell(serial, "pm", "set-app-links-allowed", "--user", "0", "--package", store, "true")

    if PLAN.get("debloat_packages"):
        print("=== 7. Reinstall User-0 Debloated Packages ===")
        for pkg in PLAN["debloat_packages"]:
            adb_shell(serial, "cmd", "package", "install-existing", "--user", "0", pkg)

    print("=== ROLLBACK COMPLETE ===")
    return 0


def main() -> int:
    if len(sys.argv) < 2 or sys.argv[1] not in ("apply", "rollback"):
        print("Usage: python run_plan.py <apply|rollback> [SERIAL]", file=sys.stderr)
        return 2
    action = sys.argv[1]
    serial = sys.argv[2] if len(sys.argv) >= 3 else None
    try:
        return do_apply(serial) if action == "apply" else do_rollback(serial)
    except Exception as exc:
        print(f"ERROR: {{exc}}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
'''


def render_summary_md(plan: dict[str, Any]) -> str:
    lines = [
        f"# Dry-Run Optimization Plan — {plan['model']} (`{plan['os_family']}`)",
        "",
        f"- **Mode:** `{plan['mode']}`",
        f"- **OEM Profile:** `{plan['oem_profile']}` (`{plan['oem_status']}`)",
        "- **Scope:** Standard non-root ADB on `--user 0` only (Red-Zone protected).",
        "- **Verification Output:** Writes `apply.log` alongside the runner and exits with code `3` if any `[MISMATCH]` occurs.",
        "",
    ]
    if plan["warnings"]:
        lines.append("## Warnings & Hard Limits")
        for w in plan["warnings"]:
            lines.append(f"- {w}")
        lines.append("")

    if plan.get("advisories"):
        lines.append("## Optional Module Advisories")
        for adv in plan["advisories"]:
            lines.append(f"- {adv}")
        lines.append("")

    if plan.get("battery_advisories"):
        lines.append("## Data-Driven BatteryStats Top Drainers (>= 25 mAh)")
        for row in plan["battery_advisories"]:
            status = "trimmed in plan" if row["already_planned_trim"] else "review with user before trimming"
            wl_note = " (currently in Doze whitelist)" if row["in_doze_whitelist"] else ""
            lines.append(f"- `{row['package']}`: **{row['mah']} mAh**{wl_note} — {status}")
        lines.append("")

    lines.append("## Planned Changes")
    v = plan["voice"]
    if v["enabled"]:
        lines.append("### 1. Voice / Gemini / Android Auto")
        if v["assistant_component"]:
            lines.append(f"- Assistant & VoiceInteraction: `{v['assistant_component']}`")
        if v["recognition_component"]:
            lines.append(f"- Voice Recognition: `{v['recognition_component']}`")
        for pkg, plist in v["grants"].items():
            lines.append(f"- Grant on `{pkg}`: `{', '.join(plist)}`")
        lines.append("")

    if plan["core_whitelist"]:
        lines.append(f"### 2. Core Notification Whitelist ({len(plan['core_whitelist'])} apps)")
        lines.append("- " + ", ".join(f"`{p}`" for p in plan["core_whitelist"]))
        lines.append("")

    if plan["battery_settings"] or plan["trim_whitelist"] or plan["rare_buckets"] or plan["frequent_buckets"]:
        lines.append("### 3. Battery Optimization")
        for ns, key, val, orig in plan["battery_settings"]:
            lines.append(f"- `{ns}.{key}`: `{orig}` → `{val}`")
        if plan["trim_whitelist"]:
            lines.append(
                f"- Remove from Doze whitelist ({len(plan['trim_whitelist'])} apps): "
                + ", ".join(f"`{p}`" for p in plan["trim_whitelist"])
            )
        if plan["rare_buckets"]:
            lines.append("- Standby bucket → `rare`: " + ", ".join(f"`{p}`" for p in plan["rare_buckets"]))
        if plan["frequent_buckets"]:
            lines.append("- Standby bucket → `frequent`: " + ", ".join(f"`{p}`" for p in plan["frequent_buckets"]))
        lines.append("")

    if plan["oem_settings"]:
        lines.append("### 4. Safe OEM Tweaks")
        for ns, key, val, orig in plan["oem_settings"]:
            lines.append(f"- `{ns}.{key}`: `{orig}` → `{val}`")
        lines.append("")

    if plan["gps_settings"] or plan["gps_grants"]:
        lines.append("### 5. GPS & Location Accuracy Fix")
        for ns, key, val, orig in plan["gps_settings"]:
            lines.append(f"- `{ns}.{key}`: `{orig}` → `{val}`")
        for pkg, plist in plan["gps_grants"].items():
            lines.append(f"- Grant on `{pkg}`: `{', '.join(plist)}`")
        lines.append("")

    if plan["play_links"]["enabled"]:
        lines.append("### 6. Play Store App Links Routing")
        if plan["play_links"]["disable_stores"]:
            lines.append(
                "- Disable OEM store link hijacking: "
                + ", ".join(f"`{s}`" for s in plan["play_links"]["disable_stores"])
            )
        lines.append(f"- Enable & verify Play Store links: `{plan['play_links']['play_store']}`")
        lines.append("")

    if plan["locale_grants"]:
        lines.append("### 7. MoreLocale 2 App Locale Permission")
        for pkg, plist in plan["locale_grants"].items():
            lines.append(f"- Grant on `{pkg}`: `{', '.join(plist)}`")
        lines.append("")

    if plan["debloat_packages"]:
        lines.append(f"### 8. Opt-In Reversible Debloat ({len(plan['debloat_packages'])} apps, User 0)")
        lines.append("- `pm uninstall -k --user 0`: " + ", ".join(f"`{p}`" for p in plan["debloat_packages"]))
        lines.append("- Rollback restores via `cmd package install-existing --user 0 <pkg>`.")
        lines.append("")

    if any(plan[k] for k in ("extra_settings", "extra_appops", "extra_deviceidle", "extra_buckets", "extra_grants")):
        lines.append("### 9. Validated Community Actions (Approved Extra Actions)")
        for ns, key, val, orig in plan["extra_settings"]:
            lines.append(f"- `{ns}.{key}`: `{orig}` → `{val}`")
        for pkg, op, mode, orig_m in plan["extra_appops"]:
            lines.append(f"- `appops` `{pkg}` `{op}`: `{orig_m}` → `{mode}`")
        for pkg, dact, _ in plan["extra_deviceidle"]:
            lines.append(f"- `deviceidle` `{dact}` `{pkg}`")
        for pkg, bname, orig_b in plan["extra_buckets"]:
            lines.append(f"- `standby_bucket` `{pkg}`: `{orig_b}` → `{bname}`")
        for pkg, plist in plan["extra_grants"].items():
            lines.append(f"- Grant on `{pkg}`: `{', '.join(plist)}`")
        lines.append("")

    if plan["extra_ui_steps"]:
        lines.append("## Approved Manual UI Steps (Community Research)")
        for step in plan["extra_ui_steps"]:
            lines.append(f"- **{step['title']}** (`{step['id']}`): *{step['menu_path']}* — {step['instruction']} (Source: {step['source_url']})")
        lines.append("")

    lines.extend(
        [
            "## Mandatory Exit Safety Step (Banking & Digital-ID Apps)",
            "After running `./apply_optimization.sh` (or `python run_plan.py apply`), **unplug the USB cable, disable USB Debugging and Developer Options**, then reboot once.",
            "",
        ]
    )
    return "\n".join(lines)


def render_readme_md(plan: dict[str, Any]) -> str:
    return "\n".join(
        [
            f"# Backup & Optimization Bundle — {plan['model']} (`{plan['os_family']}`)",
            "",
            "## Files",
            "- `plan_summary.md` — Human-readable dry-run summary & warnings.",
            "- `apply_optimization.sh` — Bash runner (macOS / Linux / Git Bash) with read-back verification (`apply.log`, exit `3` on mismatch).",
            "- `rollback.sh` — 1-to-1 Bash revert script restoring original settings, Doze, appops, buckets & user-0 debloated packages.",
            "- `run_plan.py` — Native Python 3.9+ runner (Windows PowerShell/CMD/macOS/Linux) with full read-back parity.",
            "",
            "## Usage",
            "```bash",
            "# macOS / Linux / Git Bash",
            "./apply_optimization.sh [OPTIONAL_SERIAL]",
            "./rollback.sh [OPTIONAL_SERIAL]",
            "",
            "# Windows PowerShell / CMD (or macOS/Linux via Python)",
            "python run_plan.py apply [OPTIONAL_SERIAL]",
            "python run_plan.py rollback [OPTIONAL_SERIAL]",
            "```",
            "",
            "## Safety Reminder",
            "- Always turn **OFF** *USB Debugging* and *Developer Options* after finishing so banking, payment, and national digital-ID apps operate normally.",
            f"- Follow the manual OEM UI checklist in `{plan['oem_profile']}` for vendor-specific Autostart / background power switches.",
            "",
        ]
    )


def _write_lf(path: Path, content: str) -> None:
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Generate safe CN Android optimization & rollback scripts.")
    parser.add_argument("--probe", required=True, help="Path to probe.json produced by probe.py")
    parser.add_argument(
        "--mode",
        default="balanced",
        choices=["balanced", "notifications", "voice", "battery", "all"],
        help="Optimization profile (default: balanced)",
    )
    parser.add_argument("--keep-apps", help="Comma-separated list of custom apps to keep in Doze whitelist")
    parser.add_argument("--oem-tweaks", action="store_true", help="Include verified safe OEM-specific settings")
    parser.add_argument(
        "--allow-large-whitelist",
        action="store_true",
        help="Allow Doze whitelist above the 18-app battery soft cap",
    )
    parser.add_argument(
        "--grant-assistant-personal-perms",
        action="store_true",
        help="Opt in to granting Google Assistant personal permissions (contacts, phone, precise location)",
    )
    parser.add_argument(
        "--debloat-pkgs",
        help="Opt-in comma-separated packages for reversible `pm uninstall -k --user 0` (Red-Zone gated)",
    )
    parser.add_argument(
        "--debloat-safe",
        action="store_true",
        help="Opt in to removing installed Tier-1 safe CN bloatware candidates for the detected OEM (Red-Zone gated)",
    )
    parser.add_argument(
        "--fix-play-links",
        action="store_true",
        help="Opt in to routing app store web links away from OEM CN stores to Google Play Store",
    )
    parser.add_argument(
        "--fix-gps",
        action="store_true",
        help="Opt in to prioritizing urban/indoor GPS accuracy (keeps Wi-Fi scan on, enables A-GPS, grants Maps location)",
    )
    parser.add_argument(
        "--grant-morelocale2",
        action="store_true",
        help="Opt in to granting CHANGE_CONFIGURATION to MoreLocale 2 if installed",
    )
    parser.add_argument(
        "--fix-voice",
        action="store_true",
        help="Opt in to configuring Google Voice / Gemini / Android Auto alongside balanced mode",
    )
    parser.add_argument(
        "--extra-actions",
        help="Path to validated_actions.json produced by validate_actions.py (re-validated before plan build)",
    )
    parser.add_argument("--out-dir", required=True, help="Directory to write backup and scripts")
    args = parser.parse_args(argv)

    probe = json.loads(Path(args.probe).read_text(encoding="utf-8"))
    custom_keep = [p.strip() for p in args.keep_apps.split(",") if p.strip()] if args.keep_apps else None
    debloat_pkgs = [p.strip() for p in args.debloat_pkgs.split(",") if p.strip()] if args.debloat_pkgs else None
    extra_payload = None
    if args.extra_actions:
        try:
            extra_payload = json.loads(Path(args.extra_actions).read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            print(f"BLOCKED: INVALID_EXTRA_ACTIONS: {exc}", file=sys.stderr)
            return 2

    try:
        plan = build_plan(
            probe,
            mode=args.mode,
            custom_keep=custom_keep,
            oem_tweaks=args.oem_tweaks,
            allow_large_whitelist=args.allow_large_whitelist,
            grant_assistant_personal_perms=args.grant_assistant_personal_perms,
            debloat_packages=debloat_pkgs,
            debloat_safe=args.debloat_safe,
            fix_play_links=args.fix_play_links,
            fix_gps=args.fix_gps,
            grant_morelocale2=args.grant_morelocale2,
            fix_voice=args.fix_voice,
            extra_actions_payload=extra_payload,
        )
    except ValueError as exc:
        print(f"BLOCKED: {exc}", file=sys.stderr)
        return 2

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    apply_path = out_dir / "apply_optimization.sh"
    rollback_path = out_dir / "rollback.sh"
    runner_path = out_dir / "run_plan.py"
    summary_path = out_dir / "plan_summary.md"
    readme_path = out_dir / "README.md"

    _write_lf(apply_path, render_apply_script(plan))
    _write_lf(rollback_path, render_rollback_script(plan))
    _write_lf(runner_path, render_python_runner(plan))
    _write_lf(summary_path, render_summary_md(plan))
    _write_lf(readme_path, render_readme_md(plan))

    try:
        apply_path.chmod(0o755)
        rollback_path.chmod(0o755)
        runner_path.chmod(0o755)
    except OSError:
        pass

    print(f"Generated bundle in {out_dir}: apply_optimization.sh, rollback.sh, run_plan.py, plan_summary.md, README.md")
    if plan["warnings"]:
        for w in plan["warnings"]:
            print(f"WARNING: {w}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
