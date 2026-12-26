#!/usr/bin/env python3
"""Export live-verified ([OK]) community fixes to a sanitized PR proposal in <work-dir>.

Never writes inside the skill directory. Python 3.9+ stdlib only.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path
from typing import Any, Optional

SKILL_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from device_policy import digest
from sanitize_snapshot import sanitize_content  # noqa: E402


def _is_inside_skill_root(target: Path) -> bool:
    try:
        target.resolve().relative_to(SKILL_ROOT.resolve())
        return True
    except ValueError:
        return False


def _action_verified_in_log(action: dict[str, Any], ok_lines: list[str], confirmed_ui_ids: set[str]) -> bool:
    atype = action.get("type")
    if atype == "ui_step":
        return action.get("id") in confirmed_ui_ids
    if atype == "settings_put":
        expected = f"[OK] {action['namespace']}.{action['key']} = {action['value']}"
        return any(ln.strip() == expected for ln in ok_lines)
    if atype == "appops_set":
        expected = f"[OK] appops {action['package']} {action['op']} = {action['mode']}"
        return any(ln.strip() == expected for ln in ok_lines)
    if atype == "deviceidle":
        expected = (
            f"[OK] whitelist {action['package']}"
            if action.get("action") == "add"
            else f"[OK] trimmed {action['package']}"
        )
        return any(ln.strip() == expected for ln in ok_lines)
    if atype == "standby_bucket":
        prefix = f"[OK] bucket {action['package']} ="
        allowed = {"active": ("5", "10"), "working_set": ("20",), "frequent": ("30",), "rare": ("40",)}
        return any(f"{prefix} {v}" in ok_lines for v in allowed.get(action["bucket"], ()))
    if atype == "pm_grant":
        expected = f"[OK] perm {action['package']} {action['permission']}"
        return any(ln.strip() == expected for ln in ok_lines)
    if atype == "pm_uninstall_user0":
        expected = f"[OK] debloated {action['package']}"
        return any(ln.strip() == expected for ln in ok_lines)
    return False


def build_contribution_markdown(
    probe: dict[str, Any],
    validated_payload: dict[str, Any],
    apply_log_text: str,
    confirmed_ui_ids: Optional[set[str]] = None,
) -> tuple[str, list[dict[str, Any]]]:
    ok_lines = [ln.strip() for ln in apply_log_text.splitlines() if ln.strip().startswith("[OK] ")]
    ui_ids = confirmed_ui_ids or set()
    actions = validated_payload.get("actions", [])
    marker = "[EVIDENCE] " + digest([probe, actions])
    if ("[MISMATCH]" in apply_log_text or marker not in apply_log_text.splitlines()
            or "=== SUMMARY: verified " not in apply_log_text):
        return "", []
    verified = [act for act in actions if _action_verified_in_log(act, ok_lines, ui_ids)]

    dev = probe.get("device", {})
    raw_serial = str(dev.get("serial", ""))
    extra_secrets = [raw_serial] if raw_serial and raw_serial != "[REDACTED_SERIAL]" else []

    lines = [
        "# Configuration Read-back Proposal (`cn-android-optimizer`)",
        "",
        f"- **Generated:** `{dt.date.today().isoformat()}`",
        f"- **Device:** `{dev.get('brand', '')}` `{dev.get('model', '')}` (`{dev.get('os_family', '')}`, Android `{dev.get('android_release', '')}`, SDK `{dev.get('sdk', '')}`)",
        f"- **Build:** `{dev.get('build_display', '')}`",
        "- **Verification Source:** Live Read-Back `[OK]` evidence from `apply.log` (unverified and `[MISMATCH]` items excluded).",
        "",
        "## Verified Actions",
        "",
        "| ID | Type | Title | Risk | Confirmations | Source |",
        "|---|---|---|---|---|---|",
    ]
    for act in verified:
        lines.append(
            f"| `{act['id']}` | `{act['type']}` | {act['title']} | Tier {act['risk_tier']} "
            f"| {act['confirmations']} | {act['source_url']} ({act['published_at']}) |"
        )
    lines.extend(
        [
            "",
            "## Structured JSON Payload (Review only, remeasure baselines before reuse)",
            "",
            "```json",
            json.dumps({"actions": verified}, indent=2, ensure_ascii=False),
            "```",
            "",
            "## Maintainer Review Notes",
            "- Review against `references/safety-redzone.json` and target `references/oem-*.md` before merging.",
            "- Bump `last_verified` and `verified_max_sdk` in `references/knowledge-index.json` if accepted.",
            "",
        ]
    )
    sanitized = sanitize_content("\n".join(lines), redact_serial=True, extra_secrets=extra_secrets)
    return sanitized, verified


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Export live-verified ([OK]) community fixes into a sanitized PR proposal outside <skill-dir>."
    )
    parser.add_argument("--probe", required=True, help="Path to probe.json")
    parser.add_argument("--actions", required=True, help="Path to validated_actions.json")
    parser.add_argument("--apply-log", required=True, help="Path to apply.log with [OK] lines")
    parser.add_argument("--confirmed-ui-ids", help="Comma-separated ui_step IDs verified manually on device")
    parser.add_argument("--out", required=True, help="Output Markdown path inside <work-dir> (never inside skill dir)")
    args = parser.parse_args(argv)

    out_path = Path(args.out)
    if _is_inside_skill_root(out_path):
        print(
            f"ERROR: REFUSED_SKILL_DIR_WRITE: Refusing to write contribution file inside skill directory ({out_path}).",
            file=sys.stderr,
        )
        return 2

    probe = json.loads(Path(args.probe).read_text(encoding="utf-8"))
    validated = json.loads(Path(args.actions).read_text(encoding="utf-8"))
    log_text = Path(args.apply_log).read_text(encoding="utf-8", errors="replace")
    try:
        journal = json.loads(Path(args.apply_log).with_name("journal.json").read_text(encoding="utf8"))
        if journal["phase"] != "verified" or log_text.splitlines()[0] != "[SESSION] " + journal["session"] + " apply":
            raise ValueError
    except (OSError, ValueError, IndexError, KeyError):
        print("Missing, stale or unverified session.", file=sys.stderr)
        return 2
    ui_ids = {s.strip() for s in (args.confirmed_ui_ids or "").split(",") if s.strip()}

    md_text, verified = build_contribution_markdown(probe, validated, log_text, confirmed_ui_ids=ui_ids)
    if not verified:
        print("ERROR: NO_VERIFIED_ACTIONS: Zero actions matched [OK] evidence in apply.log.", file=sys.stderr)
        return 2

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(md_text)
    print(f"Exported {len(verified)} verified action(s) to {out_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
