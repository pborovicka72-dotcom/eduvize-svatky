# Import českých jmenin

`calendar.json` je výsledný snímek. Primární sada je `data/namedays-cz.json` (366 dat z API Tomáše Motla). Doplňky pocházejí z `data/namedays-cz-verified.tsv` (BirthMinder) a `data/namedays-cz-beda.json` (běžný kalendář Beda). Import ponechává primární jméno první. Jména z Bedy přijímá pouze tehdy, když u stejného dne uvádí i primární jméno; kalendářové svátky a sporná přiřazení přeskočí.

Obnova snímku Beda pro aktuální rok (12 měsíčních stránek):

```sh
python3 scripts/fetch_beda_namedays.py --year 2026 --output data/namedays-cz-beda.json
python3 scripts/import_namedays.py --snapshot data/namedays-cz.json --apply
```

Druhý příkaz nejprve obnoví všechna česká jména z primárního snímku a potom znovu sestaví oba doplňky. Lze jej opakovat bez zdvojení jmen. Při aktualizaci primárního snímku lze použít také `python3 scripts/import_namedays.py --apply`.

Snímek Beda je pro jeden referenční rok; stejné doplňky se používají pro všechny roky lokální databáze. Při další aktualizaci kalendáře je třeba snímek znovu načíst a zkontrolovat rozdíly.
