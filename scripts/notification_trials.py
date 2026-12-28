#!/usr/bin/env python3
"""Measure notification delivery using confirmed observations or Android post timestamps."""
import argparse
from collections import defaultdict
from datetime import datetime, timezone
import json
import math
import os
from pathlib import Path
import re
import shlex
import statistics
import subprocess
import sys
import tempfile
import time

from notification_guide import checked_reader
from probe import load_redzone

# Restrict even the on-phone filter to active notifications for the owner's exact package.
POSTS = r"""
/^ *Notification List: *$/ {active=1; next}
active && /^ *$/ {exit}
active && $1 ~ /^NotificationRecord\(/ {target=($2=="pkg=" pkg && $3=="user=UserHandle{0}"); next}
target && $1 ~ /^mUpdateTimeMs=[0-9]+$/ {sub(/^mUpdateTimeMs=/,"",$1); print $1; target=0}
"""
KEYS = ("app", "event", "network", "state", "profile", "source", "window")
CALLS = ("ring", "buttons", "answered")


def package(value):
    if not re.fullmatch(r"[A-Za-z]\w*(?:\.[A-Za-z]\w*)+", value, re.ASCII):
        raise ValueError("Invalid package")
    return value


def watch(read, app, seconds):
    """A post can be an unrelated update. Only the owner can match it to their test."""
    query = "dumpsys notification 2>/dev/null | awk -v pkg=" + shlex.quote(package(app)) + " " + shlex.quote(POSTS)
    stamp = read("date +%s%3N")
    if not re.fullmatch(r"\d{13}", stamp):
        raise ValueError("Phone clock unreadable. Use manual timing.")
    start = int(stamp)
    deadline = time.monotonic() + seconds
    print("Ready. Send one test message now. Check sender and phone clock sync.", flush=True)
    stamps = set()
    while time.monotonic() < deadline:
        stamps.update(int(t) for t in read(query).splitlines()
                      if re.fullmatch(r"\d{13}", t) and start < int(t) <= start + seconds * 1000)
        time.sleep(1)
    return [datetime.fromtimestamp(t / 1000, timezone.utc).isoformat() for t in sorted(stamps)]


def timestamp(text):
    value = datetime.fromisoformat(text.replace("Z", "+00:00"))
    if value.utcoffset() is None:
        raise ValueError("Use a timestamp with a UTC offset")
    return value


def sample(args):
    row = {key: getattr(args, key) for key in KEYS}
    package(args.app)
    row.update(phase=args.phase, outcome=args.outcome, day=datetime.now(timezone.utc).date().isoformat())
    delay = args.delay
    if args.source == "android":
        if (args.event != "message" or args.profile != "owner" or args.outcome != "received"
                or not (args.sent and args.posted and args.confirm_match) or delay is not None):
            raise ValueError("Use --sent, --posted and --confirm-match for a matched owner message only")
        delay = (timestamp(args.posted) - timestamp(args.sent)).total_seconds()
    elif args.sent or args.posted or args.confirm_match:
        raise ValueError("Use --delay for observed timing")
    if args.window <= 0 or args.window > 86400:
        raise ValueError("Use a 1 to 86400 second observation window")
    if args.outcome == "missed":
        if delay is not None:
            raise ValueError("A missed alert has no latency")
    elif delay is None and args.event == "bank":
        # A genuine bank alert can be confirmed without knowing the sender's timestamp.
        pass
    elif delay is None or not math.isfinite(delay) or not 0 <= delay <= args.window:
        raise ValueError("Check the delay, clock sync and observation window")
    row["delay"] = delay
    for key in CALLS:
        flag = getattr(args, key)
        if (args.event == "call") != (flag is not None):
            raise ValueError("Calls alone require --ring, --buttons and --answered yes/no")
        if flag is not None:
            row[key] = flag == "yes"
            if args.outcome == "missed" and row[key]:
                raise ValueError("A missed alert means no observed signal")
    return row


def summarize(rows):
    groups = defaultdict(lambda: {"before": [], "after": []})
    for row in rows:
        groups[tuple(row[k] for k in KEYS)][row["phase"]].append(row)
    for key, phases in groups.items():
        item = dict(zip(KEYS, key))
        for phase, trials in phases.items():
            direct = [trial for trial in trials if trial["outcome"] == "received"]
            delays = [trial["delay"] for trial in direct if trial["delay"] is not None]
            stats = {
                "trials": len(trials),
                "direct": len(direct),
                "timed_direct": len(delays),
                "direct_rate": len(direct) / len(trials) if trials and item["source"] == "observed" else None,
                "missed": sum(trial["outcome"] == "missed" for trial in trials),
                "after_open": sum(trial["outcome"] == "after-open" for trial in trials),
                "median_seconds": statistics.median(delays) if delays else None,
                "max_seconds": max(delays, default=None),
            }
            if item["event"] == "call":
                stats.update({field: sum(trial[field] for trial in trials) for field in CALLS})
            item[phase] = stats
        before, after = (item[p]["median_seconds"] for p in ("before", "after"))
        item["direct_median_change_seconds"] = None if None in (before, after) else round(after - before, 3)
        rates = [item[p]["direct_rate"] for p in ("before", "after")]
        item["direct_rate_change"] = None if None in rates else round(rates[1] - rates[0], 4)
        yield item


def save(path, data, initial=False):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    if initial:
        with os.fdopen(os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "w", encoding="utf8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2, allow_nan=False)
            f.flush()
            os.fsync(f.fileno())
        return
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=path.name + ".", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        os.chmod(tmp_path, 0o600)
        with os.fdopen(fd, "w", encoding="utf8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2, allow_nan=False)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_path, path)
    except Exception:
        try:
            tmp_path.unlink(missing_ok=True)
        except OSError:
            pass
        raise


def main():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__)
    subs = parser.add_subparsers(dest="command", required=True)
    init = subs.add_parser("init", help="New private file for one phone and build")
    init.add_argument("--model", required=True)
    init.add_argument("--build", required=True)
    record = subs.add_parser("record")
    summary = subs.add_parser("summary")
    for sub in (init, record, summary):
        sub.add_argument("--file", required=True, type=Path)
    live = subs.add_parser("watch", help="Observe a test message only, never finance apps")
    live.add_argument("--probe", required=True, type=Path)
    live.add_argument("--serial")
    live.add_argument("--seconds", type=int, default=60)
    for sub in (record, live):
        sub.add_argument("--app", required=True)
    record.add_argument("--phase", required=True, choices=["before", "after"])
    record.add_argument("--event", required=True, choices=["message", "call", "bank"])
    record.add_argument("--network", required=True, choices=["wifi", "mobile"])
    record.add_argument("--state", required=True, choices=["awake", "locked", "reboot", "overnight"])
    record.add_argument("--profile", default="owner", choices=["owner", "clone"])
    record.add_argument("--source", default="observed", choices=["observed", "android"])
    record.add_argument("--outcome", required=True, choices=["received", "after-open", "missed"])
    record.add_argument("--window", type=int, required=True, help="Observation window in seconds")
    record.add_argument("--delay", type=float)
    record.add_argument("--sent")
    record.add_argument("--posted")
    record.add_argument("--confirm-match", action="store_true")
    for key in CALLS:
        record.add_argument("--" + key, choices=["yes", "no"])
    args = parser.parse_args()
    try:
        if args.command == "watch":
            report = json.loads(args.probe.read_text(encoding="utf8"))
            cats = report["installed_categories"]
            known = load_redzone()["app_categories"]
            if (not 1 <= args.seconds <= 300 or args.app not in cats.get("messaging_core", [])
                    or args.app not in known["messaging_core"] or args.app in known["banking_and_payments"]
                    or args.app in cats.get("banking_and_payments", [])):
                raise ValueError("Use an installed messaging app and 1–300 seconds. Time other apps manually.")
            posts = watch(checked_reader(report, args.serial), args.app, args.seconds)
            print(json.dumps({"candidate_posts_utc": posts, "status": "confirm" if posts else "inconclusive"}))
            return
        if args.command == "init":
            save(args.file, {"model": args.model, "build": args.build, "trials": []}, initial=True)
            return
        data = json.loads(args.file.read_text(encoding="utf8"))
        if args.command == "record":
            data["trials"].append(sample(args))
            save(args.file, data)
        print(json.dumps({"model": data["model"], "build": data["build"], "results": list(summarize(data["trials"]))},
                         ensure_ascii=False, indent=2))
    except (OSError, KeyError, TypeError, ValueError, RuntimeError, OverflowError, subprocess.TimeoutExpired) as exc:
        parser.error("Read timed out. Use manual timing." if isinstance(exc, subprocess.TimeoutExpired) else str(exc))


if __name__ == "__main__":
    main()
