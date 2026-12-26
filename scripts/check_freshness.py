#!/usr/bin/env python3
"""Deterministic freshness & local-cache gate deciding whether community research is needed.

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

SKILL_ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = SKILL_ROOT / "references" / "knowledge-index.json"


def load_knowledge_index() -> dict[str, Any]:
    return json.loads(INDEX_PATH.read_text(encoding="utf-8"))


from device_policy import rom_version


def evaluate_freshness(
    probe: dict[str, Any],
    apply_log_text: Optional[str] = None,
    cache_data: Optional[dict[str, Any]] = None,
    symptom: Optional[str] = None,
    force_refresh: bool = False,
    today: Optional[dt.date] = None,
    no_pc: bool = False,
) -> dict[str, Any]:
    """Return structured freshness decision, reasons, cache status, and sanitized query context."""
    index = load_knowledge_index()
    ref_today = today or dt.date.today()
    max_age_days = int(index.get("max_age_days", 120))
    cache_ttl_days = int(index.get("cache_ttl_days", 30))

    dev = probe.get("device", {})
    os_family = str(dev.get("os_family", "generic_aosp"))
    brand = str(dev.get("brand", ""))
    model = str(dev.get("model", ""))
    build_display = str(dev.get("build_display", ""))
    android_release = str(dev.get("android_release", ""))
    sdk = dev.get("sdk")

    reasons: list[str] = []
    oem_entry = index.get("oems", {}).get(os_family)

    if os_family == "generic_aosp" or oem_entry is None:
        reasons.append("unknown_or_fallback_oem")
    else:
        version = rom_version(dev)
        if not version or version not in oem_entry.get("verified_os_versions", []):
            reasons.append("unknown_or_new_rom")
        max_sdk = oem_entry.get("verified_max_sdk")
        if isinstance(sdk, int) and isinstance(max_sdk, int) and sdk > max_sdk:
            reasons.append(f"newer_android_sdk (sdk={sdk} > verified_max_sdk={max_sdk})")
        last_ver = oem_entry.get("last_verified")
        if isinstance(last_ver, str):
            try:
                ver_date = dt.date.fromisoformat(last_ver)
                age_days = (ref_today - ver_date).days
                if age_days > max_age_days:
                    reasons.append(f"stale_oem_profile (age={age_days}d > {max_age_days}d)")
            except ValueError:
                reasons.append("stale_oem_profile")

    if apply_log_text and "[MISMATCH]" in apply_log_text:
        reasons.append("apply_log_mismatch")

    known_symptoms = set(index.get("known_symptoms", []))
    clean_symptom = re.sub(r"\s+", "_", (symptom or "").strip().lower())
    if clean_symptom and (not re.fullmatch("[a-z][a-z0-9_]{0,55}", clean_symptom)
                          or re.search(r"\d{5}|serial|token|password|imei", clean_symptom)):
        clean_symptom = "other"
    if clean_symptom and clean_symptom not in known_symptoms:
        reasons.append(f"uncovered_symptom ({clean_symptom})")

    symptom_key = clean_symptom or "_general"
    legacy_cache_key = f"{os_family}|{model}|{build_display}|{sdk}"
    cache_key = f"{legacy_cache_key}|{symptom_key}"
    cache_hit = False
    cached_entry: Optional[dict[str, Any]] = None

    if not force_refresh and "apply_log_mismatch" not in reasons and isinstance(cache_data, dict):
        entries = cache_data.get("entries", cache_data)
        if isinstance(entries, dict):
            cand = entries.get(cache_key)
            if cand is None and not clean_symptom:
                cand = entries.get(legacy_cache_key)
            if isinstance(cand, dict):
                cached_at_raw = cand.get("cached_at", "")
                try:
                    cached_at = dt.date.fromisoformat(str(cached_at_raw)[:10])
                    if 0 <= (ref_today - cached_at).days <= cache_ttl_days:
                        cache_hit = True
                        cached_entry = {"cached_at": cached_at.isoformat()}
                except ValueError:
                    cache_hit = False

    research_needed = force_refresh or (bool(reasons) and not cache_hit)

    def safe_label(value):
        if not re.fullmatch(r"[\w +().-]{1,64}", value) or re.search(r"\d{8,}|serial|imei|token|(?:com|vn|org)\.", value, re.I):
            return ""
        if dev.get("serial") and str(dev["serial"]) in value:
            return ""
        return value

    # Strict PII-safe query allowlist: never include serial, user names, or banking apps
    sanitized_query_context = {
        "brand": safe_label(brand),
        "model": safe_label(model),
        "os_family": safe_label(os_family),
        "android_release": safe_label(android_release),
        "sdk": sdk if isinstance(sdk, int) and 0 < sdk < 100 else None,
        "symptom": clean_symptom or None,
    }

    return {
        "schema_version": 1,
        "checked_at": ref_today.isoformat(),
        "mode": "no_pc_ui_only" if no_pc else "adb",
        "allowed_action_types": ["ui_step"] if no_pc else None,
        "research_needed": research_needed,
        "reasons": reasons,
        "cache_hit": cache_hit,
        "cache_key": cache_key,
        "cached_entry": cached_entry,
        "load_reference": "references/community-research.md" if research_needed else None,
        "budget": {
            "max_rounds": 1,
            "max_queries": 6,
            "cache_ttl_days": cache_ttl_days,
        },
        "sanitized_query_context": sanitized_query_context,
    }


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Check whether probe.json (or a No-PC device profile) needs conditional community web research."
    )
    parser.add_argument("--probe", help="Path to probe.json (optional in No-PC mode when --os-family is provided)")
    parser.add_argument("--os-family", help="No-PC mode OEM family (e.g. vivo_originos, oppo_coloros, xiaomi_hyperos, honor_magicos, generic_aosp)")
    parser.add_argument("--brand", default="", help="Optional device brand for No-PC mode")
    parser.add_argument("--model", default="", help="Optional device model for No-PC mode")
    parser.add_argument("--android-release", default="", help="Optional Android version for No-PC mode")
    parser.add_argument("--sdk", type=int, default=None, help="Optional Android SDK int for No-PC mode")
    parser.add_argument("--apply-log", help="Optional path to apply.log to detect [MISMATCH] triggers")
    parser.add_argument("--cache", help="Optional path to <work-dir>/community-cache.json")
    parser.add_argument("--symptom", help="Optional user-reported symptom slug")
    parser.add_argument("--force-refresh", action="store_true", help="Ignore local cache TTL")
    parser.add_argument("--today", help="Override reference date YYYY-MM-DD (for deterministic testing)")
    parser.add_argument("--out", help="Write freshness report JSON to path instead of stdout")
    args = parser.parse_args(argv)

    if not args.probe and not args.os_family:
        print("ERROR: Either --probe or --os-family is required.", file=sys.stderr)
        return 2

    no_pc = not bool(args.probe)
    if args.probe:
        probe = json.loads(Path(args.probe).read_text(encoding="utf-8"))
    else:
        probe = {
            "device": {
                "os_family": args.os_family,
                "brand": args.brand,
                "model": args.model,
                "build_display": "no_pc",
                "android_release": args.android_release,
                "sdk": args.sdk,
            }
        }
    apply_log_text = Path(args.apply_log).read_text(encoding="utf-8", errors="replace") if args.apply_log and Path(args.apply_log).is_file() else None
    cache_data = None
    if args.cache and Path(args.cache).is_file():
        try:
            cache_data = json.loads(Path(args.cache).read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            cache_data = None

    ref_today = dt.date.fromisoformat(args.today) if args.today else dt.date.today()
    report = evaluate_freshness(
        probe,
        apply_log_text=apply_log_text,
        cache_data=cache_data,
        symptom=args.symptom,
        force_refresh=args.force_refresh,
        today=ref_today,
        no_pc=no_pc,
    )
    payload = json.dumps(report, indent=2, ensure_ascii=False)
    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        with open(out_path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(payload + "\n")
        print(
            f"Freshness written to {out_path} | research_needed={report['research_needed']} "
            f"| cache_hit={report['cache_hit']} | reasons={','.join(report['reasons']) or 'none'}"
        )
    else:
        print(payload)
    return 0


if __name__ == "__main__":
    sys.exit(main())
