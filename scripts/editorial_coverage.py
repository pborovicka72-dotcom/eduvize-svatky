"""Report reviewed editorial copy still missing from the local calendar."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
calendar = json.loads((ROOT / 'calendar.json').read_text(encoding='utf-8'))
catalog = json.loads((ROOT / 'data/editorial-profiles.json').read_text(encoding='utf-8'))
entries = catalog['entries']

for country, dates in calendar.items():
    names = set()
    events = set()
    for day, record in dates.items():
        names.update((country, name.strip()) for name in record['nameday'].split(',') if name.strip())
        events.update((country, day[5:], event['name']) for event in record['holidays'])
    reviewed_names = {(item['country'], item['title']) for item in entries if item['kind'] == 'name'}
    reviewed_events = {(item['country'], item['monthDay'], item['matchName']) for item in entries if item['kind'] == 'event'}
    print(f'{country}: names {len(names & reviewed_names)}/{len(names)}; events {len(events & reviewed_events)}/{len(events)}')
    print('  Missing names:', ', '.join(name for _, name in sorted(names-reviewed_names)))
    print('  Missing events:', '; '.join(f'{day} {name}' for _, day, name in sorted(events-reviewed_events)))
