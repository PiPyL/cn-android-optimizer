#!/usr/bin/env python3
"""Sanitize ADB snapshots (JSON or plain text) by redacting PII, user names, banking apps, and secrets.

Python 3.9+ standard library only. Supported platforms: macOS, Linux, Windows.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Iterable, Optional

SKILL_ROOT = Path(__file__).resolve().parent.parent
REDZONE_PATH = SKILL_ROOT / "references" / "safety-redzone.json"

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
JWT_RE = re.compile(r"\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b")
COOKIE_LINE_RE = re.compile(r"(?im)^(\s*\"?cookie\"?\s*[:=]\s*)(.+)$")
AUTH_SCHEME_RE = re.compile(
    r"(?i)(\bauthorization\b\s*[:=]\s*\"?(?:Bearer|Basic|Token|Digest)\s+)([^\s\"',;})\\\]]+)"
)
AUTH_KV_RE = re.compile(
    r"(?i)(\"?\b(?:authorization|bearer|token|access_token|refresh_token|secret|password|passwd|session_?id|api_?key)\b\"?\s*[:=]\s*\"?(?:(?:Bearer|Basic|Token|Digest)\s+)?)([^\s\"',;})\\\]]+)"
)
IMEI_RE = re.compile(
    r"(?i)(\"?\b(?:imei[12]?|meid|iccid|imsi)\b\"?\s*[:=]\s*\"?)([0-9]{10,20})"
)
GETPROP_SERIAL_RE = re.compile(
    r"(?i)(\[ro\.(?:boot\.)?serialno\]\s*:\s*\[)([^\]]+)(\])"
)
SERIAL_KV_RE = re.compile(
    r"(?i)(\"?\b(?:ro\.(?:boot\.)?serialno|device_?serial|serial)\b\"?\s*[:=]\s*\"?|^\s*Device\s*:\s*)((?:\[[0-9a-fA-F:]*:[0-9a-fA-F:.]+(?:%[A-Za-z0-9._-]+)?\]:\d{2,5}|[A-Za-z0-9._:-]{4,}))",
    re.MULTILINE,
)
WIRELESS_ADB_MDNS_RE = re.compile(
    r"\badb-[A-Za-z0-9._-]+?(?:\.|\s+)(?:_adb-tls-(?:connect|pairing)|_adb)\._tcp(?:\.local)?\.?",
    re.IGNORECASE,
)
WIRELESS_ADB_IP_PORT_RE = re.compile(
    r"(?:\[[0-9a-fA-F:]*:[0-9a-fA-F:.]+(?:%[A-Za-z0-9._-]+)?\]|\b(?:10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])(?:\.\d{1,3}){2}|169\.254(?:\.\d{1,3}){2}|127\.0\.0\.1)):\d{2,5}\b",
    re.IGNORECASE,
)
INTL_PHONE_RE = re.compile(
    r"(?<![A-Za-z0-9+])(?:\+[1-9]\d{0,2}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?(?:\d[\s.-]?){6,12}\d)(?!\d)"
)
LOCAL_PHONE_RE = re.compile(
    r"(?<!\d)0(?:3|5|7|8|9)(?:[\s.-]?\d){8}(?!\d)"
)
USERINFO_RE = re.compile(r"(UserInfo\{\d+:)(.*)(:[0-9a-fA-F]+\})")

SENSITIVE_JSON_KEYS = {
    "token",
    "access_token",
    "refresh_token",
    "secret",
    "password",
    "passwd",
    "cookie",
    "authorization",
    "api_key",
    "apikey",
    "session_id",
    "sessionid",
}
IMEI_JSON_KEYS = {"imei", "imei1", "imei2", "meid", "iccid", "imsi"}
SERIAL_JSON_KEYS = {"serial", "device_serial", "ro.serialno", "ro.boot.serialno"}
EMAIL_JSON_KEYS = {"email", "account_email"}
PHONE_JSON_KEYS = {"phone", "phone_number", "mobile"}


def _load_banking_packages() -> list[str]:
    try:
        data = json.loads(REDZONE_PATH.read_text(encoding="utf-8"))
        cats = data.get("app_categories") or data.get("vn_app_categories", {})
        pkgs = cats.get("banking_and_payments") or cats.get("banking_vn", [])
        return [p for p in pkgs if isinstance(p, str) and p]
    except (OSError, json.JSONDecodeError):
        return []


def _redact_userinfo_match(m: re.Match[str]) -> str:
    name = m.group(2).strip()
    if name.lower() == "owner":
        return m.group(0)
    return f"{m.group(1)}[REDACTED_USER]{m.group(3)}"


def _get_banking_placeholder(pkg: str, banking_map: dict[str, str]) -> str:
    if pkg not in banking_map:
        banking_map[pkg] = f"[REDACTED_BANKING_APP_{len(banking_map) + 1}]"
    return banking_map[pkg]


def _redact_banking_in_text(text: str, banking_pkgs: list[str], banking_map: dict[str, str]) -> str:
    out = text
    for pkg in banking_pkgs:
        if pkg in out:
            placeholder = _get_banking_placeholder(pkg, banking_map)
            pattern = re.compile(rf"(?<![A-Za-z0-9_.]){re.escape(pkg)}(/[A-Za-z0-9_.$]+)?(?![A-Za-z0-9_.])")
            out = pattern.sub(
                lambda m, ph=placeholder: f"{ph}/[REDACTED_COMPONENT]" if m.group(1) else ph,
                out,
            )
    return out


def sanitize_text(
    text: str,
    redact_serial: bool = False,
    extra_secrets: Optional[Iterable[str]] = None,
    redact_banking: bool = True,
    _banking_pkgs: Optional[list[str]] = None,
    _banking_map: Optional[dict[str, str]] = None,
) -> str:
    """Redact emails, JWTs, Authorization/Cookie headers, tokens, IMEIs, phones, user names, banking apps, and optional serials."""
    out = EMAIL_RE.sub("[REDACTED_EMAIL]", text)
    out = JWT_RE.sub("[REDACTED_JWT]", out)
    out = COOKIE_LINE_RE.sub(r"\1[REDACTED_COOKIE]", out)
    out = AUTH_SCHEME_RE.sub(r"\1[REDACTED_TOKEN]", out)
    out = AUTH_KV_RE.sub(r"\1[REDACTED_TOKEN]", out)
    out = IMEI_RE.sub(r"\1[REDACTED_IMEI]", out)
    out = INTL_PHONE_RE.sub("[REDACTED_PHONE]", out)
    out = LOCAL_PHONE_RE.sub("[REDACTED_PHONE]", out)
    out = USERINFO_RE.sub(_redact_userinfo_match, out)
    if redact_serial:
        out = GETPROP_SERIAL_RE.sub(r"\1[REDACTED_SERIAL]\3", out)
        out = SERIAL_KV_RE.sub(r"\1[REDACTED_SERIAL]", out)
        out = WIRELESS_ADB_MDNS_RE.sub("[REDACTED_SERIAL]", out)
        out = WIRELESS_ADB_IP_PORT_RE.sub("[REDACTED_SERIAL]", out)
    if redact_banking:
        pkgs = _banking_pkgs if _banking_pkgs is not None else _load_banking_packages()
        bmap = _banking_map if _banking_map is not None else {}
        out = _redact_banking_in_text(out, pkgs, bmap)
    if extra_secrets:
        for secret in extra_secrets:
            if secret and len(secret) >= 4:
                out = out.replace(secret, "[REDACTED_SECRET]")
    return out


def _sanitize_json_node(
    node: Any,
    redact_serial: bool,
    extra_secrets: Optional[list[str]],
    redact_banking: bool,
    banking_pkgs: list[str],
    banking_map: dict[str, str],
    parent_key: Optional[str] = None,
) -> Any:
    if isinstance(node, dict):
        is_user_entry = parent_key == "users" and "id" in node and "name" in node
        cleaned: dict[str, Any] = {}
        for k, v in node.items():
            k_str = str(k)
            kl = k_str.strip().lower()
            if kl in {"binding", "evidence", "salt", "digest", "session"}:
                continue
            out_key = (
                _get_banking_placeholder(k_str, banking_map)
                if redact_banking and k_str in banking_pkgs
                else k
            )
            if is_user_entry and kl == "name" and isinstance(v, str):
                cleaned[out_key] = v if v.strip().lower() == "owner" else "[REDACTED_USER]"
                continue
            if isinstance(v, (str, int, float)):
                if kl in SENSITIVE_JSON_KEYS:
                    cleaned[out_key] = "[REDACTED_TOKEN]"
                    continue
                if kl in IMEI_JSON_KEYS:
                    cleaned[out_key] = "[REDACTED_IMEI]"
                    continue
                if kl in EMAIL_JSON_KEYS:
                    cleaned[out_key] = "[REDACTED_EMAIL]"
                    continue
                if kl in PHONE_JSON_KEYS:
                    cleaned[out_key] = "[REDACTED_PHONE]"
                    continue
                if redact_serial and kl in SERIAL_JSON_KEYS:
                    cleaned[out_key] = "[REDACTED_SERIAL]"
                    continue
            cleaned[out_key] = _sanitize_json_node(
                v,
                redact_serial,
                extra_secrets,
                redact_banking,
                banking_pkgs,
                banking_map,
                parent_key=kl,
            )
        return cleaned
    if isinstance(node, list):
        return [
            _sanitize_json_node(
                item,
                redact_serial,
                extra_secrets,
                redact_banking,
                banking_pkgs,
                banking_map,
                parent_key=parent_key,
            )
            for item in node
        ]
    if isinstance(node, str):
        return sanitize_text(
            node,
            redact_serial=redact_serial,
            extra_secrets=extra_secrets,
            redact_banking=redact_banking,
            _banking_pkgs=banking_pkgs,
            _banking_map=banking_map,
        )
    return node


def sanitize_content(
    raw: str,
    redact_serial: bool = False,
    extra_secrets: Optional[Iterable[str]] = None,
    redact_banking: bool = True,
) -> str:
    """JSON-aware sanitizer: preserves valid JSON structure while redacting PII, user names, and banking apps."""
    secret_list = [s for s in (extra_secrets or []) if s and len(s) >= 4]
    banking_pkgs = _load_banking_packages() if redact_banking else []
    if redact_banking:
        # Keep documented system and messaging identifiers for troubleshooting.
        # Unknown packages may identify banks, employers or private apps.
        rules = json.loads(REDZONE_PATH.read_text(encoding="utf8"))
        public = {p for group in ("google_fcm_core", "google_voice_apps", "messaging_core", "maps_and_car")
                  for p in rules["app_categories"].get(group, [])}
        public.update({"com.android.vending", "jp.co.c_miyabi.morelocales"})
        found = set(re.findall(r"(?<![\w.])[a-zA-Z]\w*(?:\.[a-zA-Z]\w*)+\b", raw))
        banking_pkgs = sorted(set(banking_pkgs) | {p for p in found - public
                              if not p.startswith(("android.permission.", "secure.", "system.", "global.", "ro."))
                              and not re.search(r"https://"+re.escape(p)+r"(?:/|\b)", raw)})
        raw = re.sub(r"(?m)^\[(?:SESSION|EVIDENCE)\].*$", "[PRIVATE]", raw)
    banking_map: dict[str, str] = {}
    stripped = raw.lstrip()
    if stripped.startswith("{") or stripped.startswith("["):
        try:
            parsed = json.loads(raw)
        except json.JSONDecodeError:
            parsed = None
        if isinstance(parsed, (dict, list)):
            cleaned_obj = _sanitize_json_node(
                parsed,
                redact_serial=redact_serial,
                extra_secrets=secret_list,
                redact_banking=redact_banking,
                banking_pkgs=banking_pkgs,
                banking_map=banking_map,
            )
            return json.dumps(cleaned_obj, indent=2, ensure_ascii=False) + "\n"
    return sanitize_text(
        raw,
        redact_serial=redact_serial,
        extra_secrets=secret_list,
        redact_banking=redact_banking,
        _banking_pkgs=banking_pkgs,
        _banking_map=banking_map,
    )


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Redact PII (emails, tokens, cookies, JWTs, IMEIs, phones, user names, banking apps, serials) from snapshots."
    )
    parser.add_argument("--in", dest="in_path", required=True, help="Input text/JSON file path")
    parser.add_argument("--out", dest="out_path", required=True, help="Output sanitized file path")
    parser.add_argument("--redact-serial", action="store_true", help="Also redact device serial values")
    parser.add_argument("--keep-banking", action="store_true", help="Keep banking & payment package names unredacted")
    parser.add_argument(
        "--secret",
        action="append",
        default=[],
        help="Additional literal string to redact (can be repeated)",
    )
    args = parser.parse_args(argv)

    src = Path(args.in_path)
    dst = Path(args.out_path)
    raw = src.read_text(encoding="utf-8", errors="replace")
    cleaned = sanitize_content(
        raw,
        redact_serial=args.redact_serial,
        extra_secrets=args.secret,
        redact_banking=not args.keep_banking,
    )
    dst.parent.mkdir(parents=True, exist_ok=True)
    with open(dst, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(cleaned)
    print(f"Sanitized snapshot written to: {dst}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
