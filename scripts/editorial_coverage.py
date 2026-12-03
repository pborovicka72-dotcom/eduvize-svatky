"""Report reviewed editorial copy still missing from the local calendar.

Run with --strict as a release gate once the full catalog is complete.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
calendar = json.loads((ROOT / 'calendar.json').read_text(encoding='utf-8'))
catalog = json.loads((ROOT / 'data/editorial-profiles.json').read_text(encoding='utf-8'))
entries = catalog['entries']

missing_total = 0
for country in ('cz', 'sk'):
    dates = calendar[country]
    names = set()
    events = set()
    for day, record in dates.items():
        names.update((country, name.strip()) for name in record['nameday'].split(',') if name.strip())
        events.update((country, day[5:], event['name']) for event in record['holidays'])
    reviewed_names = {(item['country'], item['title']) for item in entries if item['kind'] == 'name'}
    reviewed_events = {(item['country'], item.get('monthDay'), item['matchName']) for item in entries if item['kind'] == 'event'}
    missing_names = names - reviewed_names
    missing_events = {(location, day, title) for location, day, title in events
                      if (location, day, title) not in reviewed_events
                      and (location, None, title) not in reviewed_events}
    missing_total += len(missing_names) + len(missing_events)
    print(f'{country}: names {len(names)-len(missing_names)}/{len(names)}; events {len(events)-len(missing_events)}/{len(events)}')
    print('  Missing names:', ', '.join(name for _, name in sorted(missing_names)))
    print('  Missing events:', '; '.join(f'{day} {name}' for _, day, name in sorted(missing_events)))

if '--strict' in sys.argv and missing_total:
    raise SystemExit(f'Editorial catalog is incomplete: {missing_total} calendar assignments missing')
