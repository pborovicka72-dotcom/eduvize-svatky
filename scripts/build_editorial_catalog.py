"""Build the complete source-linked name catalog from checked local drafts.

Existing individually reviewed entries and all event texts are preserved.
Run the coverage and JavaScript tests after rebuilding.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / 'data/editorial-profiles.json'
SOURCES = (
    ROOT / 'data/name-profiles-review.json',
    ROOT / 'data/name-profiles-sk-review.json',
)


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))


def main():
    catalog = load(CATALOG)
    existing = [entry for entry in catalog['entries'] if entry['kind'] != 'name' or 'reviewedAt' in entry]
    names = {(entry['country'], entry['title']) for entry in existing if entry['kind'] == 'name'}
    ids = {entry['id'] for entry in existing}
    drafts = []
    for path in SOURCES:
        drafts.extend(load(path)['entries'])

    for draft in drafts:
        key = (draft['country'], draft['title'])
        if key in names:
            continue
        assert draft['kind'] == 'name', draft['id']
        assert len(draft['sentences']) >= 5, draft['id']
        assert len(' '.join(draft['sentences'])) >= 240, draft['id']
        assert not any(sentence.startswith(('V českém kalendáři připadají jmeniny na ', 'V slovenskom kalendári pripadajú meniny na ')) for sentence in draft['sentences']), draft['id']
        assert all(re.search(r'[.!?]$', sentence) for sentence in draft['sentences']), draft['id']
        assert all(source['url'].startswith('https://') for source in draft['sources']), draft['id']
        assert draft['id'] not in ids, draft['id']
        published = {field: value for field, value in draft.items() if field != 'status'}
        existing.append(published)
        names.add(key)
        ids.add(draft['id'])

    calendar = load(ROOT / 'calendar.json')
    for country in ('cz', 'sk'):
        required = {(country, name.strip()) for day in calendar[country].values()
                    for name in day['nameday'].split(',') if name.strip()}
        assert required == {name for name in names if name[0] == country}, country

    catalog['entries'] = existing
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(existing)} published profiles, including {len(names)} names')


if __name__ == '__main__':
    main()
