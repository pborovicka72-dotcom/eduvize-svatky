#!/usr/bin/env python3
"""Rebuild Czech namedays from the complete primary calendar and two documented supplements."""
import argparse
import copy
import csv
import datetime as dt
import json
import re
from pathlib import Path

BIRTHMINDER_URL = "https://birthminder.app/credits/cs-name-days-revisions.tsv"
BEDA_URL = "https://kalendar.beda.cz"
NAME = re.compile(r"[^\W\d_]+(?:[ -][^\W\d_]+)*\Z", re.UNICODE)
# The upstream name list also contains a traditional feast on 2 February.
NON_NAME_OBSERVANCES = {"02-02": {"Hromnice"}}


def split_names(value):
    return [part.strip() for part in (value or "").split(",") if part.strip()]


def read_birthminder(path):
    lines = [line for line in path.read_text().splitlines() if not line.startswith("#")]
    rows = list(csv.DictReader(lines, delimiter="\t"))
    if len(rows) < 400:
        raise ValueError("BirthMinder source is incomplete")
    by_day = {}
    for row in rows:
        day, month = map(int, row["date"].split("/"))
        key = dt.date(2028, month, day).strftime("%m-%d")
        name = row["name"].strip()
        if row["layer"] not in {"A", "B", "C"} or not NAME.fullmatch(name):
            raise ValueError(f"Invalid BirthMinder name: {row}")
        if name not in by_day.setdefault(key, []):
            by_day[key].append(name)
    return by_day


def read_beda(path):
    snapshot = json.loads(path.read_text())
    year = snapshot["reference_year"]
    if snapshot["source"] != BEDA_URL or not 2020 <= year <= 2050:
        raise ValueError("Unexpected Beda snapshot")
    days = snapshot["days"]
    expected = {(dt.date(year, 1, 1) + dt.timedelta(days=i)).strftime("%m-%d")
                for i in range(366 if dt.date(year, 12, 31).timetuple().tm_yday == 366 else 365)}
    if set(days) != expected:
        raise ValueError("Incomplete Beda calendar")
    return year, {key: split_names(value) for key, value in days.items()}


def enrich(calendar, primary, birthminder, beda_year, beda):
    result = copy.deepcopy(calendar)
    result.pop("nameday_supplement", None)
    counts = {"birthminder": set(), "beda": set()}
    for date, entry in result["cz"].items():
        key = date[5:]
        original = primary[key]
        if not isinstance(original, list):
            raise ValueError(f"Invalid primary names at {key}")
        merged = original[:]
        sources = []
        if original:
            for name in birthminder.get(key, []):
                if name.casefold() not in {current.casefold() for current in merged}:
                    merged.append(name)
                    counts["birthminder"].add((key, name))
                    if BIRTHMINDER_URL not in sources:
                        sources.append(BIRTHMINDER_URL)
            beda_names = beda.get(key, [])
            # The printed calendar must confirm the primary name; this rejects
            # holiday text and dates whose name assignment differs by edition.
            if original[0].casefold() in {name.casefold() for name in beda_names}:
                for name in beda_names:
                    if not NAME.fullmatch(name):
                        raise ValueError(f"Invalid Beda name at {key}: {name}")
                    if name.casefold() not in {current.casefold() for current in merged}:
                        merged.append(name)
                        counts["beda"].add((key, name))
                        if BEDA_URL not in sources:
                            sources.append(BEDA_URL)
        observances = NON_NAME_OBSERVANCES.get(key, set())
        if observances:
            for name in observances:
                if name in merged and not any(event["name"] == name for event in entry["holidays"]):
                    entry["holidays"].append({"name": name, "type": "significant", "day_off": False})
            merged = [name for name in merged if name not in observances]
        entry["nameday"] = ", ".join(merged)
        entry.pop("nameday_supplement_source", None)
        entry.pop("nameday_supplement_license", None)
        if sources:
            entry["nameday_supplement_sources"] = sources
        else:
            entry.pop("nameday_supplement_sources", None)
    result["nameday_supplements"] = [
        {"source": "https://birthminder.app/cs/svatky/", "data": BIRTHMINDER_URL,
         "attribution": "BirthMinder; autoři Wikipedie (Jmeniny)", "license": "CC BY-SA 4.0"},
        {"source": BEDA_URL, "reference_year": beda_year,
         "method": "Printed calendar names appended only where the primary name agrees"},
    ]
    return result, {source: len(names) for source, names in counts.items()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("calendar", type=Path)
    parser.add_argument("primary_snapshot", type=Path)
    parser.add_argument("birthminder_tsv", type=Path)
    parser.add_argument("beda_snapshot", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    primary = json.loads(args.primary_snapshot.read_text())["days"]
    year, beda = read_beda(args.beda_snapshot)
    result, counts = enrich(json.loads(args.calendar.read_text()), primary,
                            read_birthminder(args.birthminder_tsv), year, beda)
    args.output.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"Added {counts['birthminder']} BirthMinder and {counts['beda']} Beda names")
