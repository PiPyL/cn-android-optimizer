#!/usr/bin/env python3
"""Generate safety-gated optimization, journal-based rollback scripts, and cross-platform Python runner.

Python 3.9+ standard library only. Supported platforms: macOS, Linux, Windows.
"""

from __future__ import annotations

import argparse
import json
import re
import secrets
import sys
from pathlib import Path
from typing import Any, Optional

SKILL_ROOT = Path(__file__).resolve().parent.parent
REDZONE_PATH = SKILL_ROOT / "references" / "safety-redzone.json"
OEM_CAP_PATH = SKILL_ROOT / "references" / "oem-capabilities.json"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from device_policy import digest, removal_allowed, validate_binding
from plan_runtime import actions
from notification_guide import guide, SYMPTOMS
from validate_actions import validate_actions_payload, is_redzone_package as protected  # noqa: E402


def load_oem_capabilities() -> dict[str, Any]:
    return json.loads(OEM_CAP_PATH.read_text(encoding="utf-8"))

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

def load_redzone() -> dict[str, Any]:
    return json.loads(REDZONE_PATH.read_text(encoding="utf-8"))


def sanitize_comment(text: str) -> str:
    """Strip CR/LF and control characters so metadata can never break shell comments or echo lines."""
    return re.sub(r"[\r\n\x00-\x1f\x7f]+", " ", str(text or "")).strip()


def validate_package(pkg: str) -> str:
    if not VALID_PKG_RE.fullmatch(pkg):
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


def is_redzone_package(pkg, os_family, redzone):
    return protected(pkg, redzone)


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
            "required for rollback. Re-run probe.py first."
        )

    os_family = probe["device"]["os_family"]
    if os_family == "huawei_harmonyos_next":
        raise ValueError(
            "UNSUPPORTED_OS: Huawei HarmonyOS NEXT is non-AOSP and not supported by ADB scripts."
        )
    if target_user != 0:
        raise ValueError(
            f"PROTECTED_USER: Refusing to target protected user {target_user} (e.g. XSpace / Private Space)."
        )
    for pkg in uninstall_packages or []:
        validate_package(pkg)
        if is_redzone_package(pkg, os_family, redzone) or not removal_allowed(pkg, probe, redzone):
            raise ValueError(
                f"REDZONE_BLOCKED: Refusing destructive action on protected system package '{pkg}'."
            )


def select_doze_core_apps(
    probe: dict[str, Any],
    redzone: dict[str, Any],
    custom_keep: Optional[list[str]] = None,
    allow_large_whitelist: bool = False,
    reserve_pkgs: Optional[list[str]] = None,
) -> tuple[list[str], list[str]]:
    """Honor explicit targets first, then reserve room for chat, banking, and explicit IME apps."""
    warnings: list[str] = []
    cap = int(redzone.get("doze_whitelist_soft_cap", 18))
    cats = probe.get("installed_categories", {})

    priority = list(dict.fromkeys(validate_package(p) for p in (custom_keep or [])))
    reserved = list(dict.fromkeys(validate_package(p) for p in (reserve_pkgs or [])))
    if len(set(priority) | set(reserved)) > cap and not allow_large_whitelist:
        raise ValueError("Requested list exceeds soft cap. Review --allow-large-whitelist.")
    fcm = cats.get("google_fcm_core", [p for p in cats.get("google_core", [])
                                     if p in {"com.google.android.gms", "com.google.android.gsf"}])
    banks = cats.get("banking_and_payments", cats.get("banking_vn", []))
    messages = cats.get("messaging_core", [])
    preferred = ("com.zing.zalo", "com.facebook.orca", "com.whatsapp", "org.telegram.messenger")
    chats = [pkg for pkg in preferred if pkg in messages]
    ordered = list(dict.fromkeys(validate_package(p) for p in priority + fcm + chats + banks + messages))
    reserved_set = set(reserved)
    if not allow_large_whitelist:
        selected: list[str] = []
        trimmed: list[str] = []
        for pkg in ordered:
            if pkg in reserved_set or len(set(selected) | reserved_set) < cap:
                selected.append(pkg)
            else:
                trimmed.append(pkg)
        ordered = selected
        if trimmed:
            warnings.append(
                f"Doze whitelist capped at {cap} apps for standby battery health; omitted: {', '.join(trimmed)} "
                "(pass --allow-large-whitelist or --keep-apps to customize)."
            )
    elif len(set(ordered) | reserved_set) > cap:
        warnings.append(
            f"Doze whitelist has {len(set(ordered) | reserved_set)} apps (above recommended soft cap {cap}); monitor idle battery."
        )
    return ordered, warnings


def build_plan(
    probe: dict[str, Any],
    mode: str = "focused",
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
    only_apps=None,
    trim_apps=None,
    reduce_scans=False,
    maps_mic=False,
    fix_ime: Optional[list[str]] = None,
    grant_ime_mic: bool = False,
    symptom="delay",
    lang="en",
    extra_actions_payload: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """Compute a deterministic, validated, scoped plan from probe.json."""
    redzone = load_redzone()
    oem_caps = load_oem_capabilities().get("oems", {})
    assert_safe_plan(probe, redzone, target_user=0)

    os_family = sanitize_comment(probe["device"]["os_family"])
    oem_cap = oem_caps.get(os_family, oem_caps.get("generic_aosp", {}))
    oem_profile = sanitize_comment(probe["device"].get("oem_profile", oem_cap.get("profile_doc", "references/oem-generic-aosp.md")))
    cloned_feature = sanitize_comment(oem_cap.get("cloned_app_feature_name", "Cloned Apps"))
    gms_status = probe.get("gms_status", "unknown")
    warnings: list[str] = []
    advisories: list[str] = []

    if gms_status == "disabled_by_oem":
        dis_pkgs = ", ".join(probe.get("disabled_gms_packages", [])) or "GMS/Play Store"
        warnings.append(
            f"GMS disabled by OEM (disabled_gms_packages={dis_pkgs}). Re-enable Basic Google Services "
            "in Settings (or run `pm enable --user 0 <pkg>`) for Google-dependent features."
        )
    elif gms_status in {"missing_gms", "gms_only_no_playstore"}:
        warnings.append(
            f"GMS bootstrap incomplete (gms_status={gms_status}). Complete Google services setup "
            "(enable Basic Google Services and install Google Play Store) for Google-dependent features."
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
            if cand in oem_stores or not removal_allowed(cand, probe, redzone):
                skipped_stores.append(cand)
                continue
            combined_debloat.append(cand)
        if skipped_stores:
            warnings.append(
                f"Protected store or default application: {', '.join(skipped_stores)}."
            )
    combined_debloat.extend(debloat_packages or [])
    combined_debloat.extend(extra_debloat)
    clean_debloat = list(dict.fromkeys(combined_debloat))
    assert_safe_plan(probe, redzone, target_user=0, uninstall_packages=clean_debloat)

    if grant_assistant_personal_perms and not (fix_voice or mode in {"voice", "all"}):
        raise ValueError("Personal grants require explicit voice setup.")
    ime_pkgs = list(dict.fromkeys(validate_package(p) for p in (fix_ime or [])))
    if grant_ime_mic and not ime_pkgs:
        raise ValueError("IME microphone grant requires --fix-ime.")
    if only_apps and (custom_keep or mode not in {"focused", "notifications"}):
        raise ValueError("--only-apps cannot be combined with --keep-apps or a broader preset.")
    if custom_keep:
        custom_keep = [validate_package(p) for p in custom_keep]

    aa_cap = probe.get("android_auto_capability", "not_installed")
    cats = probe.get("installed_categories", {})
    orig_wl = set(probe.get("doze_whitelist_user", []))
    orig_buckets: dict[str, Optional[int]] = probe.get("standby_buckets", {})
    settings = probe.get("settings", {})
    voice = probe.get("voice", {})

    do_notify = bool(only_apps or custom_keep and mode == "focused") or mode in {"balanced", "notifications", "all"}
    do_voice = fix_voice or (mode in {"voice", "all"})
    do_battery = bool(reduce_scans or trim_apps)
    do_extra_car = mode == "all"
    effective_oem_tweaks = oem_tweaks or (mode == "all")

    for u in probe.get("users", []):
        if u["id"] in redzone.get("warn_users", []):
            warnings.append(
                f"Detected cloned-app user {u['id']} ({cloned_feature}: {sanitize_comment(u.get('name', ''))}). "
                "Global settings and Doze may affect other profiles; configure Autostart & background power manually in UI for cloned apps."
            )

    declared_oem_tweaks = oem_cap.get("safe_oem_tweaks", [])
    if oem_tweaks and not declared_oem_tweaks:
        warnings.append(
            f"No verified ADB OEM-specific keys are registered for {os_family} in oem-capabilities.json; "
            f"follow the manual UI checklist in {oem_profile}."
        )

    # 1. Core Doze whitelist
    core_wl: list[str] = []
    if only_apps:
        core_wl = list(dict.fromkeys(validate_package(p) for p in only_apps))
        if len(core_wl) > redzone["doze_whitelist_soft_cap"] and not allow_large_whitelist:
            raise ValueError("Explicit selection exceeds cap. Review --allow-large-whitelist.")
    elif do_notify:
        core_wl, wl_warns = select_doze_core_apps(
            probe, redzone, custom_keep, allow_large_whitelist, reserve_pkgs=ime_pkgs
        )
        warnings.extend(wl_warns)

    # 1b. Third-party keyboard (IME) anti-kill & optional mic grant (decoupled from POST_NOTIFICATIONS)
    probe_ime = probe.get("ime") if isinstance(probe.get("ime"), dict) else {}
    ime_unavail = set(probe_ime.get("unavailable", []))
    for pkg in ime_pkgs:
        if pkg in ime_unavail:
            raise ValueError(f"IME package unavailable on owner profile: {pkg}")
    if len(set(core_wl) | set(ime_pkgs)) > redzone["doze_whitelist_soft_cap"] and not allow_large_whitelist:
        raise ValueError("Requested list exceeds soft cap. Review --allow-large-whitelist.")
    ime_grants: dict[str, list[str]] = {}
    probed_ime_apps = probe_ime.get("apps", {}) if isinstance(probe_ime, dict) else {}
    for pkg in ime_pkgs:
        if pkg not in probed_ime_apps:
            warnings.append(
                f"IME package {pkg} was not inspected by probe.py; re-run probe.py --ime {pkg} "
                "to verify RECORD_AUDIO permission and OEM AppOps state before applying."
            )
        ime_info = probed_ime_apps.get(pkg, {})
        mic_granted = ime_info.get("record_audio_granted")
        if mic_granted is None:
            mic_granted = probe.get("permissions_user0", {}).get(pkg, {}).get("android.permission.RECORD_AUDIO")
        mic_appop = ime_info.get("record_audio_appop", "unknown")
        if mic_appop in {"ignore", "deny", "foreground"}:
            warnings.append(
                f"OEM Privacy/Security Manager limits RECORD_AUDIO AppOps ({mic_appop}) for keyboard {pkg}; "
                "allow microphone in OEM App Permissions / Privacy settings."
            )
        if grant_ime_mic:
            if mic_granted is None:
                raise ValueError(
                    f"IME microphone state unknown for {pkg}. Re-run probe.py --ime {pkg} or grant manually."
                )
            if mic_granted is False:
                ime_grants[pkg] = ["android.permission.RECORD_AUDIO"]
        elif mic_granted is False:
            advisories.append(
                f"Keyboard {pkg} lacks RECORD_AUDIO permission; pass --grant-ime-mic with owner approval "
                "to grant voice typing microphone access."
            )

    # Protected keep-set (protects FCM core, wearables/smartwatches, digital car keys, active IMEs, and --keep-apps)
    companion_protected = set(cats.get("wearables_and_car_companions", [])) | set(cats.get("car_key_companion", []))
    protected_keep = set(core_wl) | set(ime_pkgs) | {"com.google.android.gms", "com.google.android.gsf"} | companion_protected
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
            if not pref_vis.startswith("com.google.android.googlequicksearchbox/"):
                raise ValueError("Unexpected Google assistant component")
        if pref_recog:
            validate_component(pref_recog)
            if not pref_recog.startswith(("com.google.android.tts/", "com.google.android.googlequicksearchbox/")):
                raise ValueError("Unexpected Google recognition component")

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

    if maps_mic:
        pkg = "com.google.android.apps.maps"
        perm = "android.permission.RECORD_AUDIO"
        mic = probe.get("permissions_user0", {}).get(pkg, {}).get(perm)
        if mic is None:
            raise ValueError("Maps microphone state unknown. Check app permissions manually.")
        if not mic:
            voice_actions["enabled"] = True
            if perm not in voice_actions["grants"].setdefault(pkg, []):
                voice_actions["grants"][pkg].append(perm)
    if do_battery:
        if fix_gps and reduce_scans:
            raise ValueError("GPS and reduced scanning conflict. Choose one.")
        scan_keys = ("wifi_scan_always_enabled", "ble_scan_always_enabled") if reduce_scans else ()

        for key in scan_keys:
            orig = settings.get(f"global.{key}", "")
            if orig == "1":
                battery_settings.append(("global", key, "0", orig if orig else "null"))

        trim_candidates = set(cats.get("maps_and_car", []) + cats.get("heavy_background_trim", []))
        for pkg in dict.fromkeys(trim_apps or []):
            validate_package(pkg)
            if pkg not in trim_candidates or pkg in protected_keep or is_redzone_package(pkg, os_family, redzone):
                raise ValueError("Protected or unmeasured trim target: " + pkg)
            if pkg in orig_wl:
                trim_wl.append(pkg)
            level = orig_buckets.get(pkg)
            if pkg in orig_wl:
                warnings.append("Remove exemption only. Re-measure the effective bucket for " + pkg)
                continue
            if level in (10, 20, 30) and pkg in rare_set:
                rare_buckets.append(pkg)
            elif level in (10, 20) and pkg in freq_set:
                frequent_buckets.append(pkg)
            else:
                warnings.append("Keeping existing standby bucket for " + pkg)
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
        if orig_agps == "0":
            gps_settings.append(("global", "assisted_gps_enabled", "1", orig_agps if orig_agps else "null"))
        maps_loc = probe.get("location", {}).get("maps_permissions_user0")
        if maps_loc is None:
            maps_loc = probe.get("permissions_user0", {}).get("com.google.android.apps.maps", {})
        missing_loc = [
            validate_permission(p)
            for p in ("android.permission.ACCESS_COARSE_LOCATION", "android.permission.ACCESS_FINE_LOCATION")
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

    # Track original standby buckets and appops for rollback
    device = probe["device"]
    binding = device.get("binding")
    serial = device.get("serial")
    if binding is not None:
        salt, digest_hex, source = validate_binding(binding)
        binding = {"salt": salt, "digest": digest_hex, "source": source}
    elif serial and not serial.startswith("["):
        salt = secrets.token_hex(16)
        binding = {"salt": salt, "digest": digest([salt, serial]), "source": "transport"}
    if not binding:
        raise ValueError("No device binding. Run probe.py again with --redact-serial.")
    if device.get("transport") == "wireless" and binding.get("source") != "ro.serialno":
        warnings.append(
            "Wireless ADB device did not expose a hardware serial (ro.serialno); "
            "probe over USB before applying if you need verify/rollback to survive a wireless port change after reboot."
        )
    if clean_debloat:
        warnings.append("Review recovery for this exact build before removal. Data and reinstall are not guaranteed.")
    if set(clean_debloat) & (set(custom_keep or []) | set(ime_pkgs)):
        raise ValueError("Cannot keep and remove the same app.")
    diagnostics = probe.get("notifications", {})
    if diagnostics.get("diagnostic_error"):
        warnings.append(
            "Notification diagnostics were incomplete ("
            + str(diagnostics["diagnostic_error"])
            + "); verify app channels and background data manually."
        )
    targets = [p for p in core_wl if p not in {"com.google.android.gms", "com.google.android.gsf"}]
    notify = [p for p in targets if p in probe.get("notification_permissions_user0", {})
              or p == "com.zing.zalo" or p in diagnostics.get("apps", {})]
    banks = set(cats.get("banking_and_payments", cats.get("banking_vn", [])))
    checks = {}
    for pkg in targets:
        issue = "bank" if symptom == "delay" and pkg in banks else symptom
        checks[pkg] = list(guide(probe, pkg, issue, lang))
        app = diagnostics.get("apps", {}).get(pkg, {})
        if app.get("stopped") or app.get("suspended") or app.get("disabled"):
            warnings.append("Stopped, suspended or disabled. Check manually before relying on alerts: " + pkg)
        channels = app.get("channels") or {}
        if channels.get("calls_blocked") or channels.get("calls_quiet"):
            warnings.append("Possible blocked or quiet call channel. Check on the phone: " + pkg)
        if app.get("data_denied"):
            warnings.append("Background mobile data restricted: " + pkg)
        if pkg in diagnostics.get("unavailable", []):
            warnings.append("Unavailable on owner profile: " + pkg)
    if (device.get("sdk") or 0) < 33:
        notify = []
    for pkg in sorted(set(core_wl) - set(notify)):
        if pkg not in {"com.google.android.gms", "com.google.android.gsf"}:
            warnings.append("Check the app notification status and channels manually: " + pkg)
    for pkg in notify:
        if probe.get("notification_permissions_user0", {}).get(pkg) is not True:
            warnings.append("Check POST_NOTIFICATIONS first: " + pkg)
    plan = {
        "binding": binding,
        "build": device.get("build_display"),
        "auto_removals": [p for p in clean_debloat if p not in (debloat_packages or []) and p not in extra_debloat],
        "readiness": probe.get("adb_write_readiness", "unknown"),
        "evidence": digest([probe, (extra_actions_payload or {}).get("actions", [])]),
        "notify_checks": notify,
        "notification_guidance": checks,
        "expected_perms": {p + " " + perm: probe["permissions_user0"][p][perm]
                           for p, perms in extra_grants.items() for perm in perms},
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
        "ime_packages": ime_pkgs,
        "ime_grants": ime_grants,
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
    }
    actions(plan)
    return plan


def render_python_runner(plan):
    src = Path(__file__).with_name("plan_runtime.py").read_text(encoding="utf8")
    return src + "\n\nPLAN = " + repr(plan) + """
if __name__ == "__main__":
    try:
        sys.exit(main())
    finally:
        print("Banking/Digital-ID: disconnect USB/wireless ADB, revoke debugging authorizations, disable USB and wireless debugging, and restore OEM security options.")
"""


def wrapper(action):
    return '#!/usr/bin/env bash\nset -eu\nexec python3 "$(dirname "$0")/run_plan.py" ' + action + ' "$@"\n'


def render_apply_script(plan):
    return wrapper("apply")


def render_rollback_script(plan):
    return wrapper("rollback")


def render_summary_md(plan):
    lines = [f"# {plan['model']} | {plan['build']} | {plan['mode']}", "",
             "Review each target before applying. A live snapshot determines which writes are needed.",
             "Global settings and Doze can affect other profiles. Removing apps may lose data.",
             "Configuration read-back does not establish real-world success.", ""]
    lines += ["- " + note for note in plan["warnings"] + plan["advisories"]]
    lines += ["", "## Proposed changes", ""]
    for row in actions(plan):
        kind, key = row["kind"], row["key"]
        scope = "device" if key.startswith("global.") or kind == "idle" else "user 0"
        lines.append(f"- [{scope}] {kind} {key} = {row['value']}")
    if plan["voice"]["restart_tts_before_setting"]:
        lines.append("- [user 0] Stop Google TTS before changing recognition. A running session cannot be restored.")
    if not actions(plan):
        lines.append("No writes planned. Review manually.")
    lines += ["", "## Checks", ""]
    for pkg in plan["notify_checks"]:
        lines.append("- POST_NOTIFICATIONS, channels, Data Saver, DND, locked-screen message and call: " + pkg)
    if plan.get("notification_guidance"):
        lines.append("A failed app does not cancel other app checks. Partial results require review and may need rollback.")
        for pkg, steps in plan["notification_guidance"].items():
            lines.append(f"\n### {pkg}")
            for step in steps:
                lines.append(f"- {step['instruction']} {step['label']}".rstrip())
    if plan["play_links"]["enabled"]:
        lines.append("- Verify market:// and https://play.google.com separately, then open both manually.")
    for pkg in plan.get("ime_packages", []):
        lines.append(
            f"- Keyboard {pkg}: enable OEM Autostart, set battery to Unrestricted/High background power, "
            "disable Pause app activity if unused, and review Secure Keyboard for password fields manually in Settings."
        )
    for step in plan["extra_ui_steps"]:
        lines.append(f"- {step['title']} | {step['menu_path']} | {step['instruction']} | {step['source_url']}")
    lines += ["", "## Data-Driven BatteryStats Top Drainers", "",
              "Review usage and foreground time. No automatic restriction based on this list."]
    lines.extend(f"- {r['package']} ({r['mah']} mAh)" for r in plan["battery_advisories"])
    return "\n".join(lines) + "\n"


def render_readme_md(plan):
    return """# Private session
Review plan_summary.md with the owner. Keep this directory private and intact.
With Python 3.9+ and platform-tools, run python3 run_plan.py apply [SERIAL] once.
Run python3 run_plan.py verify [SERIAL] to recheck configuration after reboot.
Run python3 run_plan.py drift [SERIAL] for a read-only post-OTA drift report (never apply or rollback on a new build).
Run python3 run_plan.py rollback [SERIAL] to restore journaled changes on the same build.
Bash entry points use the same Python runner. On Windows use py -3.
A nonzero exit means incomplete or unverified. Retain journal.json for recovery.
Check [SKIPPED] and [APP] per package. A partial session may include pending changes.
Rollback covers all touched packages. Re-probe and create a new session for any retry.
Rollback cannot guarantee data, OEM side effects or app functionality.
After testing restore developer security options, disconnect wireless ADB (`adb disconnect`) if used, revoke USB/wireless debugging authorizations, disable USB and wireless debugging, and unplug.
"""


def _write_lf(path: Path, content: str) -> None:
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(content)


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Generate safe CN Android optimization & rollback scripts.")
    parser.add_argument("--probe", required=True, help="Path to probe.json produced by probe.py")
    parser.add_argument(
        "--mode",
        default="focused",
        choices=["focused", "balanced", "notifications", "voice", "battery", "all"],
        help="Optimization profile (default: focused)",
    )
    parser.add_argument("--symptom", choices=[s for s in SYMPTOMS if s != "sms"], default="delay",
                        help="Select notification guidance, not extra writes")
    parser.add_argument("--lang", choices=["en", "vi"], default="en", help="Language of notification checklists")
    parser.add_argument("--only-apps", help="Only prioritize these user-0 packages")
    parser.add_argument("--trim-apps", help="Restrict only these measured trim candidates")
    parser.add_argument("--reduce-scans", action="store_true", help="Opt in to device-wide Wi-Fi and BLE scan reduction")
    parser.add_argument("--maps-mic", action="store_true", help="Grant only missing Maps microphone permission")
    parser.add_argument(
        "--fix-ime",
        help="Comma-separated third-party keyboard (IME) package(s) to exempt from background killing without requiring POST_NOTIFICATIONS",
    )
    parser.add_argument(
        "--grant-ime-mic",
        action="store_true",
        help="Opt in to granting RECORD_AUDIO to --fix-ime keyboard package(s) with owner approval",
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
        help="Opt-in comma-separated packages for conditional `pm uninstall -k --user 0` (Red-Zone gated)",
    )
    parser.add_argument(
        "--debloat-safe",
        action="store_true",
        help="Opt in to removing installed reviewed CN bloatware candidates for the detected OEM (Red-Zone gated)",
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
    parser.add_argument("--recovery-record", help="Local record of packages previously restored on the same model and build")
    parser.add_argument("--out-dir", required=True, help="Directory to write backup and scripts")
    args = parser.parse_args(argv)

    try:
        probe = json.loads(Path(args.probe).read_text(encoding="utf-8"))
    except (ValueError, OSError) as e:
        print("BLOCKED: Invalid probe:", e, file=sys.stderr)
        return 2
    custom_keep = [p.strip() for p in args.keep_apps.split(",") if p.strip()] if args.keep_apps else None
    fix_ime = [p.strip() for p in args.fix_ime.split(",") if p.strip()] if args.fix_ime else None
    debloat_pkgs = [p.strip() for p in args.debloat_pkgs.split(",") if p.strip()] if args.debloat_pkgs else None
    extra_payload = None
    if args.extra_actions:
        try:
            extra_payload = json.loads(Path(args.extra_actions).read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            print(f"BLOCKED: INVALID_EXTRA_ACTIONS: {exc}", file=sys.stderr)
            return 2

    try:
        recovery = {}
        if args.recovery_record:
            recovery = json.loads(Path(args.recovery_record).read_text(encoding="utf8"))
        plan = build_plan(
            probe,
            mode=args.mode,
            only_apps=[p.strip() for p in args.only_apps.split(",")] if args.only_apps is not None else None,
            symptom=args.symptom, lang=args.lang,
            trim_apps=args.trim_apps.split(",") if args.trim_apps else None,
            reduce_scans=args.reduce_scans,
            maps_mic=args.maps_mic,
            fix_ime=fix_ime,
            grant_ime_mic=args.grant_ime_mic,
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
        if plan["auto_removals"]:
            if (not isinstance(recovery, dict) or recovery.get("model") != plan["model"]
                    or recovery.get("build") != plan["build"] or not isinstance(recovery.get("restored"), list)
                    or not set(plan["auto_removals"]).issubset(recovery["restored"])):
                raise ValueError("Automatic removal requires --recovery-record for this model, build and every package.")
    except (ValueError, OSError, TypeError, KeyError, AttributeError) as exc:
        print(f"BLOCKED: {exc}", file=sys.stderr)
        return 2

    out_dir = Path(args.out_dir)
    plan["session"] = secrets.token_hex(16)
    try:
        out_dir.mkdir(parents=True, exist_ok=False, mode=0o700)
    except FileExistsError:
        print("BLOCKED: choose a new session directory", file=sys.stderr)
        return 2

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
        apply_path.chmod(0o700)
        rollback_path.chmod(0o700)
        runner_path.chmod(0o700)
    except OSError:
        pass

    print(f"Generated bundle in {out_dir}: apply_optimization.sh, rollback.sh, run_plan.py, plan_summary.md, README.md")
    if plan["warnings"]:
        for w in plan["warnings"]:
            print(f"WARNING: {w}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
