#!/usr/bin/env python3
"""Validate one snapshot file (raw-data/*.json).

Checks the JSON Schema (when the jsonschema package is installed) and then
rules a schema cannot express: real timestamps with an offset, end after
start, known providers, unique ids, sorted events, and https-only sources.

Usage: python3 scripts/validate.py raw-data/2026-12-29T1125+0800.json
Exit code 0 means valid; 1 means errors were printed.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATA = sorted((ROOT / "raw-data").glob("*.json"))[-1] if (ROOT / "raw-data").is_dir() and any((ROOT / "raw-data").glob("*.json")) else ROOT / "raw-data"
SCHEMA = ROOT / "data" / "resets.schema.json"


def parse_time(value: str) -> datetime:
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        raise ValueError("missing UTC offset")
    return dt


def check_zone(name: str) -> bool:
    try:
        ZoneInfo(name)
        return True
    except (ZoneInfoNotFoundError, ValueError):
        return False


def schema_errors(data: dict) -> list[str]:
    try:
        import jsonschema  # type: ignore
    except ImportError:
        print("note: jsonschema not installed, skipping schema check", file=sys.stderr)
        return []
    schema = json.loads(SCHEMA.read_text(encoding="utf-8"))
    validator = jsonschema.Draft202012Validator(
        schema, format_checker=jsonschema.FormatChecker()
    )
    errors = []
    for err in sorted(validator.iter_errors(data), key=lambda e: list(e.path)):
        where = "/".join(str(p) for p in err.path) or "(root)"
        errors.append(f"schema: {where}: {err.message}")
    return errors


def rule_errors(data: dict) -> list[str]:
    errors: list[str] = []
    providers = data.get("providers", {})
    events = data.get("events", [])

    for field in ("updated_at",):
        try:
            parse_time(data.get(field, ""))
        except ValueError as exc:
            errors.append(f"{field}: {exc}")
    if not check_zone(data.get("display_timezone", "")):
        errors.append("display_timezone: unknown IANA zone")

    for i, r in enumerate(data.get("rules", [])):
        if r.get("provider") not in providers:
            errors.append(f"rules[{i}]: provider '{r.get('provider')}' not in providers")
        for url in r.get("source_urls", []):
            parsed = urlparse(url)
            if parsed.scheme != "https" or not parsed.netloc:
                errors.append(f"rules[{i}]: source url must be https: {url}")

    seen: set[str] = set()
    previous_start = None
    for i, ev in enumerate(events):
        label = f"events[{i}] ({ev.get('id', '?')})"
        eid = ev.get("id")
        if eid in seen:
            errors.append(f"{label}: duplicate id")
        seen.add(eid)

        if ev.get("provider") not in providers:
            errors.append(f"{label}: provider '{ev.get('provider')}' not in providers")

        try:
            start = parse_time(ev.get("start", ""))
        except ValueError as exc:
            errors.append(f"{label}: start {exc}")
            continue

        end_raw = ev.get("end")
        etype = ev.get("type")
        if etype in ("double_usage", "reset_offer") and end_raw is None:
            errors.append(f"{label}: type '{etype}' needs an end time")
        if end_raw is not None:
            try:
                end = parse_time(end_raw)
                if end <= start:
                    errors.append(f"{label}: end must be after start")
            except ValueError as exc:
                errors.append(f"{label}: end {exc}")

        if not check_zone(ev.get("timezone", "")):
            errors.append(f"{label}: unknown timezone '{ev.get('timezone')}'")

        if ev.get("status") == "predicted" and ev.get("confidence") == "high":
            errors.append(f"{label}: a predicted event cannot have high confidence")

        for url in ev.get("source_urls", []):
            parsed = urlparse(url)
            if parsed.scheme != "https" or not parsed.netloc:
                errors.append(f"{label}: source url must be https: {url}")

        if previous_start is not None and start < previous_start:
            errors.append(f"{label}: events must be sorted by start")
        previous_start = start

    return errors


def main(argv: list[str]) -> int:
    path = Path(argv[1]) if len(argv) > 1 else DEFAULT_DATA
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"error: cannot read {path}: {exc}")
        return 1

    errors = schema_errors(data) + rule_errors(data)
    if errors:
        for e in errors:
            print(f"error: {e}")
        print(f"\n{len(errors)} problem(s) in {path}")
        return 1
    print(f"ok: {path} ({len(data.get('events', []))} events)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
