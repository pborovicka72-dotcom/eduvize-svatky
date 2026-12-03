# Eduvize · Svátky a jmeniny

Výstup kalendáře používá geometrii a obsahové profily z centrálního design systému. Číslo šablony již neurčuje vlastní výjimky pro velikosti a viditelnost částí.

## Autorské medailony jmen a významných dnů

Ověřené texty jsou ve verzovaném katalogu `data/editorial-profiles.json`. Každý záznam obsahuje samostatné věty, datum kontroly a odkazy na zdroje faktů. Výstup načte katalog jednou a v malém segmentu zobrazí jen celé věty, které se vejdou. U vlastních textů ukazuje odkazy jako „Zdroje faktů“; starší převzaté texty si ponechávají své licenční označení.

Před přidáním záznamu ověřte každé konkrétní tvrzení v uvedených zdrojích, napište text vlastními slovy a spusťte `node --test tests/editorial-catalog.test.mjs` a `python3 scripts/editorial_coverage.py`. Záznamy pro více jmen nebo svátků ve stejný den mají samostatná ID. Katalog nyní obsahuje texty pro všech 35 českých a 19 slovenských typů svátků a významných dnů. Jmenné medailony zůstávají rozpracované; chybějící položky nadále používají dosavadní zdrojový režim. Před finálním vydáním musí projít `python3 scripts/editorial_coverage.py --strict`.

Soubory `data/name-history-review.json` a `data/name-history-extra-review.json` uchovávají rozepsané původní poznámky ke všem 485 českým jménům v aktuálním kalendáři (483 odlišných klíčů po odstranění diakritiky). Jde o redakční podklady, nikoli o schválené medailony: zatím se uživatelům nenačítají. Před publikováním každé poznámky je potřeba ověřit konkrétní tvrzení a zasadit je do úplného textu.

`data/name-history-sk-extra-review.json` obsahuje 182 samostatně formulovaných poznámek pro slovenská jména, která nesdílejí český klíč. Spolu s poznámkami k příbuzným českým jménům pokrývají celou slovenskou část kalendáře. Jsou určené výhradně k ověření; nepřekládají se automaticky do veřejného katalogu.

`data/name-profiles-review.json` uchovává sestavený pracovní text pro všech 485 českých jmen. Není zapojený do aplikace: část záznamů je krátká, opakuje příbuzné informace nebo vyžaduje ověření významu. Po redakční úpravě se schválený záznam přesune do `data/editorial-profiles.json`; závěrečná kontrola přitom počítá pouze skutečně zveřejňované položky.
`data/name-facts-extra-review.json` k 74 jménům bez podrobnějšího výchozího hesla shromažďuje předběžné výklady původu a významu. Také tyto údaje čekají na nezávislou redakční kontrolu a nejsou součástí výstupu.

`data/name-source-candidates.json` obsahuje pro všech 960 jednotlivých jmen v české a slovenské části kalendáře datum a možné podklady. Každá položka má alespoň jeden odkaz, ale jejich přítomnost nepotvrzuje správnost údajů: konkrétní tvrzení je nutné před publikováním ověřit. „Hromnice“ jsou v surovém zdroji vedeny mezi jmény; při importu se správně převádějí na tradiční významný den.

- `segment-profile.js`: geometrie a priority dat.
- `holidays-layout.js`: převod profilu na prezentační tokeny.
- `holidays.css`: vzhled podle aktivní šablony.
- `segment-display.js`: přesné rozlišení segmentu a proporcionální zmenšení.

[Úplná specifikace a mapa všech segmentů](https://github.com/pborovicka72-dotcom/eduvize-styly/blob/main/design-system/SEGMENT-PROFILES.md).

Dnešní jmeniny a zapnuté dnešní události mají přednost. Přehled dalších dnů respektuje nastavení uživatele i kapacitu segmentu: běžný profil až 6 dnů, panoramatický až 3, kompaktní bez samostatného přehledu. Nejde o oprávnění zobrazovat více údajů, než uživatel zvolil.

`?debug=1` ukáže profil a skutečné rozměry. Test profilu pokrývá všech 36 segmentů; viz centrální `design-system/tests/segment-profile.test.mjs`. Test kalendáře zůstává v `tests/calendar.test.mjs`.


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
