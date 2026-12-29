#!/usr/bin/env python3
"""Read-only post-OTA drift checker compatible with v3.0/v3.1/v3.2 session bundles.

Safely parses PLAN from an existing session's run_plan.py via ast.literal_eval (never exec),
reads journal.json without modifying it, and compares tracked settings against live ADB state.
Python 3.9+ standard library only.
"""

from __future__ import annotations

import argparse
import ast
import json
import sys
from pathlib import Path
from typing import Any, Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plan_runtime  # noqa: E402


def extract_plan(runner_path: Path) -> dict[str, Any]:
    """Safely extract the embedded PLAN literal from a standalone run_plan.py."""
    try:
        source = runner_path.read_text(encoding="utf-8")
    except OSError as exc:
        raise ValueError(f"Cannot read runner '{runner_path}': {exc}") from exc
    try:
        tree = ast.parse(source, filename=str(runner_path))
    except SyntaxError as exc:
        raise ValueError(f"Invalid Python syntax in '{runner_path}': {exc}") from exc
    for node in reversed(tree.body):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == "PLAN":
                    try:
                        value = ast.literal_eval(node.value)
                    except (ValueError, SyntaxError) as exc:
                        raise ValueError(f"PLAN literal in '{runner_path}' is not a safe constant: {exc}") from exc
                    if not isinstance(value, dict):
                        raise ValueError("Embedded PLAN must be a dictionary.")
                    for req in ("session", "binding", "model", "build"):
                        if req not in value:
                            raise ValueError(f"Embedded PLAN is missing required key '{req}'.")
                    return value
    raise ValueError(f"No top-level PLAN assignment found in '{runner_path}'.")


def load_session(session_dir: Path) -> tuple[dict[str, Any], dict[str, Any]]:
    runner_path = session_dir / "run_plan.py"
    journal_path = session_dir / "journal.json"
    if not runner_path.is_file():
        raise ValueError(f"Missing run_plan.py in session directory '{session_dir}'.")
    if not journal_path.is_file():
        raise ValueError(f"Missing journal.json in session directory '{session_dir}'.")
    plan = extract_plan(runner_path)
    try:
        state = json.loads(journal_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise ValueError(f"Invalid journal.json in '{session_dir}': {exc}") from exc
    if not isinstance(state, dict) or not isinstance(state.get("rows"), list):
        raise ValueError("Invalid journal.json structure.")
    try:
        expected_rows = plan_runtime.actions(plan)
    except (KeyError, TypeError, ValueError) as exc:
        raise ValueError(f"Invalid embedded PLAN structure: {exc}") from exc
    if not expected_rows:
        raise ValueError("No tracked actions in this bundle.")
    if (
        state.get("session") != plan.get("session")
        or len(expected_rows) != len(state["rows"])
        or not all(
            isinstance(actual, dict) and all(actual.get(k) == v for k, v in expected.items())
            for expected, actual in zip(expected_rows, state["rows"])
        )
    ):
        raise ValueError("journal.json does not match embedded PLAN.")
    if state.get("phase") not in {"applied", "verified", "partial"}:
        raise ValueError(f"Apply incomplete or already rolled back (phase={state.get('phase')!r}).")
    return plan, state


def run_ota_drift(
    session_dir: Path,
    serial: Optional[str] = None,
    emit=None,
) -> dict[str, Any]:
    plan, state = load_session(session_dir)
    emit_fn = emit if emit is not None else (lambda line: print(line, flush=True))
    had_plan = hasattr(plan_runtime, "PLAN")
    prev_plan = getattr(plan_runtime, "PLAN", None)
    had_serial = hasattr(plan_runtime, "SERIAL")
    prev_serial = getattr(plan_runtime, "SERIAL", None)
    try:
        plan_runtime.PLAN = plan
        plan_runtime.SERIAL = plan_runtime.bind(serial)
        current_build = plan_runtime.guard_ota_drift()
        summary = plan_runtime.check_drift(state["rows"], state, current_build, emit=emit_fn)
        if summary["kept"] + summary["reset"] + summary["unreadable"] == 0:
            raise plan_runtime.Blocked("No applied items to check in journal.")
        return summary
    finally:
        if had_plan:
            plan_runtime.PLAN = prev_plan
        elif hasattr(plan_runtime, "PLAN"):
            delattr(plan_runtime, "PLAN")
        if had_serial:
            plan_runtime.SERIAL = prev_serial
        elif hasattr(plan_runtime, "SERIAL"):
            delattr(plan_runtime, "SERIAL")


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Read-only post-OTA drift check against an existing session bundle."
    )
    parser.add_argument(
        "--session",
        required=True,
        help="Path to an existing session directory containing run_plan.py and journal.json",
    )
    parser.add_argument("--serial", help="Optional ADB device serial")
    parser.add_argument("--json", action="store_true", help="Print structured JSON summary")
    args = parser.parse_args(argv)

    lines: list[str] = []
    emit = lines.append if args.json else (lambda line: print(line, flush=True))

    try:
        summary = run_ota_drift(Path(args.session), serial=args.serial, emit=emit)
    except ValueError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    except plan_runtime.Blocked as exc:
        if args.json:
            print(json.dumps({"error": str(exc), "drift_blocked": True}, indent=2, ensure_ascii=False))
        else:
            print(f"[MISMATCH] {exc}", file=sys.stderr)
        return 3

    if args.json:
        print(json.dumps(summary, indent=2, ensure_ascii=False))
    return 3 if (summary["reset"] > 0 or summary["unreadable"] > 0) else 0


if __name__ == "__main__":
    sys.exit(main())
