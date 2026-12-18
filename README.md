# Eduvize · Svátky a jmeniny

Výstup kalendáře používá geometrii a obsahové profily z centrálního design systému. Číslo šablony již neurčuje vlastní výjimky pro velikosti a viditelnost částí.

## Autorské medailony jmen a významných dnů

Verzovaný katalog `data/editorial-profiles.json` nyní obsahuje medailony všech **485 českých a 475 slovenských jmen** z aktivního kalendáře. Obsahuje také samostatné texty pro všech 35 českých a 19 slovenských typů svátků a významných dnů. Každý text má nejméně šest vět, nejméně 300 znaků a odkazy na podklady k faktům. Dříve jednotlivě ověřené medailony zůstaly zachované; ostatní nemají přidělené datum individuální kontroly. Malý segment vybírá celé věty podle skutečně dostupného prostoru, větší může zobrazit celý text.

Zdrojové návrhy jsou v `data/name-profiles-review.json` a `data/name-profiles-sk-review.json`. Pro vytvoření katalogu spusťte `python3 scripts/build_editorial_catalog.py`. Skript zachová dříve individuálně ověřené záznamy, zkontroluje délku, zdroje, jedinečnost ID a úplné pokrytí kalendáře. Poté spusťte `python3 scripts/editorial_coverage.py --strict`, `node --test tests/*.test.mjs` a testy Pythonu. Soubory `data/name-history-review.json`, `data/name-history-extra-review.json`, `data/name-history-sk-extra-review.json`, `data/name-facts-extra-review.json`, `data/name-profiles-cz-extra-review.json` a `data/name-profiles-sk-extra-review.json` uchovávají pracovní podklady. Nejsou načítané ve veřejné aplikaci.

`data/name-source-candidates.json` uchovává odkazy pro všech 960 jmen. Odkaz sám o sobě nepotvrzuje každé tvrzení; při obsahové úpravě ověřte konkrétní údaj v uvedeném zdroji. Texty jsou formulované vlastními slovy a veřejný výstup uvádí zdroje faktů. Část slovenských vět byla připravena pomocí lokálního modelu [BiDi-ces-slk](https://huggingface.co/allegro/BiDi-ces-slk) společnosti Allegro (licence CC BY 4.0) a následně jazykově upravena.

- `segment-profile.js`: geometrie a priority dat.
- `holidays-layout.js`: převod profilu na prezentační tokeny.
- `holidays.css`: vzhled podle aktivní šablony.
- `segment-display.js`: přesné rozlišení segmentu a proporcionální zmenšení.

[Úplná specifikace a mapa všech segmentů](https://github.com/pborovicka72-dotcom/eduvize-styly/blob/main/design-system/SEGMENT-PROFILES.md).

Dnešní jmeniny a zapnuté dnešní události mají přednost. Přehled dalších dnů respektuje nastavení uživatele i kapacitu segmentu: běžný profil až 6 dnů, panoramatický až 3, kompaktní bez samostatného přehledu. Nejde o oprávnění zobrazovat více údajů, než uživatel zvolil.

`?debug=1` ukáže profil a skutečné rozměry. Test profilu pokrývá všech 36 segmentů; viz centrální `design-system/tests/segment-profile.test.mjs`. Test kalendáře zůstává v `tests/calendar.test.mjs`.

## Kalendárium dne

`data/almanac.json` je společný redakční zdroj krátkých historických událostí a výročí osobností pro všech 366 dat včetně 29. února. Svátky a jmeniny jej zobrazují vedle stávajícího medailonku jen ve velkém čtecím panelu; malé segmenty a jejich stránkování zůstávají beze změny. Školní kalendář čte stejný soubor v detailu vybraného dne. Tři původně připravené dny obsahují vlastní text a odkaz na konkrétní podklad. Další výročí vycházejí z českého výběru [Wikipedie: On this day](https://cs.wikipedia.org/api/rest_v1/feed/onthisday/selected/12/04); text je pouze typograficky upraven a veřejně se u něj zobrazuje odkaz na zdroj, označení úpravy a licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Každý záznam má vlastní zdrojový odkaz. Před publikací je vhodná obsahová redakční revize výběru i formulací.

První ověřená sada pokrývá 4. prosince, 28. října a 17. listopadu. Jde o redakční začátek, nikoli automaticky převzaté kalendárium pro všech 366 dat. Na státní svátky má přednost stávající výklad svátku; položky kalendária jej doplňují jiným faktem. Další záznamy se doplňují pouze s ověřeným datem a zdrojem.



## Úplný zdroj českých jmenin

Jmeniny jsou oddělené od kalendářních událostí. Celoroční základ pochází z [České jmeniny API – Tomáš Motl](https://tomasmotl.cz/aplikace/jmeniny). Uložený export `data/namedays-cz.json` obsahuje všech **366 dat**, seznamy jmen, původ zdroje a čas importu. Ověřené doplňky v `data/namedays-cz-verified.tsv` a `data/namedays-cz-beda.json` rozšiřují aktivní kalendář na **485 různých českých jmen**; položku Hromnice importer přesouvá mezi kalendářní události. Postup začlenění je v `scripts/README-namedays.md`. Provoz čte místní `calendar.json`; není závislý na dostupnosti API.

```sh
python3 scripts/import_namedays.py --apply
```

Importer čte celý přestupný rok, respektuje omezení požadavků a při přerušení pokračuje z pracovní mezipaměti. Neúplná či chybná data odmítne. Teprve po validaci promítne celý zdroj do všech podporovaných let 2025–2035. Svátky, jejich typy a pracovní volno zachovává beze změny. Pro obnovu z uloženého exportu:

```sh
python3 scripts/import_namedays.py --snapshot data/namedays-cz.json --apply
```

Původní SvátkyAPI nebylo použito pro nový import: jeho interval vrací jen 365 záznamů a například 2. listopadu zaměňuje jmeniny za Památku zesnulých. Slovenská data tato změna neupravuje.

Slovenský Velký pátek a Velikonoční pondělí byly v původním exportu TESTu pro roky 2025–2035 chybně o měsíc později. V `calendar.json` jsou opravené na skutečná data; kontrola v `tests/calendar.test.mjs` je porovnává s českým kalendářem.

## Prostor pro popis a souběh událostí

NSP a kiosek sdílejí jednu čtecí plochu. Jmeniny a svátky se střídají po 20 sekundách včetně hlavičky. Delší text se dělí podle skutečné kapacity na celé části bez ztráty slov. Běžná stránka ukáže všechny popisy pod sebou.

Následující dny mají vlastní pás a nadpis vzniká ze skutečného počtu vykreslených karet. S popisem je široký výstup omezen na nejvýše 3 následující dny, portrétní na 4 (vždy také respektuje zvolený limit a kapacitu segmentu). Žádná karta není nahrazena popisem. Česká i slovenská varianta mají samostatné skloňování.
