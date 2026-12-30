#!/usr/bin/env python3
"""Pick the newest snapshot in raw-data/ and write data/latest.json + data/index.json.

Snapshot files are named by the Taiwan time they were collected, for example
raw-data/2026-12-29T1030+0800.json (no colons, so the name works everywhere).
Each snapshot is a full copy of the data, not a diff.

Checks before writing anything:
  * every snapshot file name has the right shape and a real time;
  * the newest snapshot passes scripts/validate.py;
  * its updated_at is the same minute as its file name;
  * no event id from the previous snapshot disappears unless the new snapshot
    lists it under "removed" with a reason (stops a bad run from wiping history).

If any check fails the script exits with 1 and writes nothing, so the Pages
workflow stops and the site keeps serving the last good build.

Usage: python3 scripts/build_latest.py [--raw raw-data] [--out data] [--check-all]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import validate  # noqa: E402  (scripts/validate.py)

ROOT = Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^(\d{4}-\d{2}-\d{2})T(\d{2})(\d{2})([+-]\d{2})(\d{2})\.json$")


def snapshot_time(name: str) -> datetime | None:
    m = NAME_RE.match(name)
    if not m:
        return None
    day, hh, mm, oh, om = m.groups()
    try:
        return datetime.fromisoformat(f"{day}T{hh}:{mm}:00{oh}:{om}")
    except ValueError:
        return None


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def check_one(path: Path) -> tuple[list[str], dict | None]:
    try:
        data = load(path)
    except (OSError, json.JSONDecodeError) as exc:
        return [f"{path.name}: cannot read: {exc}"], None
    errors = [f"{path.name}: {e}" for e in validate.schema_errors(data) + validate.rule_errors(data)]
    when = snapshot_time(path.name)
    try:
        updated = validate.parse_time(data.get("updated_at", ""))
        if when and abs((updated - when).total_seconds()) >= 60:
            errors.append(f"{path.name}: updated_at {data['updated_at']} does not match the file name")
    except ValueError:
        pass  # already reported by rule_errors
    return errors, data


def check_removals(prev_name: str, prev: dict, cur_name: str, cur: dict) -> list[str]:
    prev_ids = {e["id"] for e in prev.get("events", [])}
    cur_ids = {e["id"] for e in cur.get("events", [])}
    declared = {r["id"] for r in cur.get("removed", [])}
    missing = sorted(prev_ids - cur_ids - declared)
    return [
        f"{cur_name}: event '{i}' from {prev_name} is gone; add it back or list it under \"removed\""
        for i in missing
    ]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", default=str(ROOT / "raw-data"))
    ap.add_argument("--out", default=str(ROOT / "data"))
    ap.add_argument("--check-all", action="store_true", help="validate every snapshot, not only the newest")
    args = ap.parse_args()

    raw = Path(args.raw)
    errors: list[str] = []
    snapshots: list[tuple[datetime, Path]] = []
    for p in sorted(raw.glob("*.json")):
        when = snapshot_time(p.name)
        if when is None:
            errors.append(f"{p.name}: file name must look like 2026-12-29T1030+0800.json")
            continue
        snapshots.append((when, p))
    if not snapshots:
        errors.append(f"no snapshots in {raw}")
    snapshots.sort(key=lambda s: s[0])

    times = [s[0] for s in snapshots]
    if len(set(times)) != len(times):
        errors.append("two snapshot files have the same time")

    to_check = snapshots if args.check_all else snapshots[-2:]
    parsed: dict[Path, dict] = {}
    for _, p in to_check:
        errs, data = check_one(p)
        errors += errs
        if data is not None:
            parsed[p] = data

    if len(snapshots) >= 2:
        pairs = zip(snapshots, snapshots[1:]) if args.check_all else [(snapshots[-2], snapshots[-1])]
        for (_, a), (_, b) in pairs:
            if a in parsed and b in parsed:
                errors += check_removals(a.name, parsed[a], b.name, parsed[b])

    if errors:
        for e in errors:
            print(f"error: {e}")
        print(f"\n{len(errors)} problem(s); nothing written")
        return 1

    newest_time, newest = snapshots[-1]
    latest = dict(parsed[newest])
    latest.pop("$schema", None)
    latest["snapshot"] = f"raw-data/{newest.name}"

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "latest.json").write_text(json.dumps(latest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    index = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "latest": f"raw-data/{newest.name}",
        "snapshots": [f"raw-data/{p.name}" for _, p in reversed(snapshots)],
    }
    (out / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"ok: latest = {newest.name} ({len(latest.get('events', []))} events, {len(snapshots)} snapshot(s))")
    return 0


if __name__ == "__main__":
    sys.exit(main())
