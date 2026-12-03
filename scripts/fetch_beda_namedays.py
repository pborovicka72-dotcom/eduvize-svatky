#!/usr/bin/env python3
"""Snapshot all twelve months of the current Czech calendar at kalendar.beda.cz."""
import argparse
import datetime as dt
from html import unescape
import json
from pathlib import Path
import re
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE = "https://kalendar.beda.cz"
MONTHS = ("LEDEN", "ÚNOR", "BŘEZEN", "DUBEN", "KVĚTEN", "ČERVEN", "ČERVENEC", "SRPEN", "ZÁŘÍ", "ŘÍJEN", "LISTOPAD", "PROSINEC")
DAY = re.compile(r"<td class='(?:normal|holiday)(?: current)?'><div class='day'><div class='big'>(\d+)</div><div class='(?:small|tiny|nano)'>(.*?)</div>", re.S)
TAG = re.compile(r"<[^>]+>")


def parse_month(html, year, month):
    desktop = html.split("<div class='mobil'>", 1)[0]
    if MONTHS[month-1] not in desktop or f"roční kalendář na rok {year}" not in desktop:
        raise ValueError(f"Unexpected month page: {year}-{month:02}")
    days = {}
    for day, raw in DAY.findall(desktop):
        key = f"{month:02}-{int(day):02}"
        dt.date(year, month, int(day))
        if key in days:
            raise ValueError(f"Duplicate day: {key}")
        # A second line describes a holiday or memorial day, not a given name.
        first_line = raw.split("<br", 1)[0]
        days[key] = unescape(TAG.sub("", first_line)).replace("\u00a0", " ").strip()
    expected = {(dt.date(year, month, 1) + dt.timedelta(days=i)).strftime("%m-%d")
                for i in range(31) if (dt.date(year, month, 1) + dt.timedelta(days=i)).month == month}
    if set(days) != expected:
        raise ValueError(f"Incomplete month {year}-{month:02}: {len(days)} days")
    return days


def fetch(year, html_dir=None):
    all_days = {}
    for month in range(1, 13):
        if html_dir:
            html = (html_dir / f"{month:02}.html").read_text()
        else:
            url = f"{BASE}/{year}-{month:02}"
            request = Request(url, headers={"User-Agent": "Eduvize nameday calendar import"})
            for attempt in range(4):
                try:
                    with urlopen(request, timeout=25) as response:
                        html = response.read().decode("utf-8")
                    break
                except (HTTPError, URLError) as exc:
                    if attempt == 3:
                        raise
                    time.sleep(3 * (attempt + 1))
            time.sleep(1)
        all_days.update(parse_month(html, year, month))
    if len(all_days) != (366 if dt.date(year, 12, 31).timetuple().tm_yday == 366 else 365):
        raise ValueError("Incomplete annual calendar")
    return {"source": BASE, "reference_year": year,
            "retrieved": dt.datetime.now(dt.timezone.utc).isoformat(), "days": all_days}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--year", type=int, default=dt.date.today().year)
    parser.add_argument("--html-dir", type=Path, help="Use saved month HTML files for validation")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    result = fetch(args.year, args.html_dir)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(f"Validated {len(result['days'])} days from {BASE}/{args.year}-MM")
