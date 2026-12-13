# Modell-lyd

Appen spiller en lydfil når en øvelse med `audio`-felt aktiveres. Filene ligger i `public/audio/` og nås som `/rulle-r/audio/<id>.m4a`.

| Øvelse | Fil | Innhold |
| --- | --- | --- |
| Motorsykkelen | `brrr.m4a` | lepperulle «brrrrrrr» |
| Traktoren | `prrr.m4a` | leppe-tunge «prrrrrrr» |
| Drrr-traktoren | `drrr.m4a` | stemt trille «drrrrrrr» |
| T-da-rekken | `tda.m4a` | «t-da, t-da, t-da» |
| Vokalgarasjen | `tde.m4a` | «t-de, t-de, t-de» |
| T-dipp t-dapp | `tdipp.m4a` | «t-dipp, t-dapp, t-desko» |
| Trollspråk-telling | `tdetti.m4a` | «t-detti, t-detti-en, t-detti-to» |

Ordøvelsene har bevisst ingen lyd: en voksen sier ordet. Skal de få modell-lyd senere, legges `ord-<ord>.m4a` i samme mappe og kobles på i `src/content.ts`.

## Kilder og lisens

| Fil | Kilde | Lisens |
| --- | --- | --- |
| `brrr.m4a` | [Bilabial trill.ogg](https://commons.wikimedia.org/wiki/File:Bilabial_trill.ogg), Wikimedia Commons | CC BY-SA 3.0 |
| `prrr.m4a` | [Voiceless bilabial trill.ogg](https://commons.wikimedia.org/wiki/File:Voiceless_bilabial_trill.ogg), Wikimedia Commons | CC0 |
| `drrr.m4a` | [Alveolar trill.ogg](https://commons.wikimedia.org/wiki/File:Alveolar_trill.ogg), Wikimedia Commons | CC BY-SA 3.0 |

Filene er konvertert til mono AAC i 44,1 kHz, støytrimmet og normert til −16 LUFS, slik at de spiller likt på iPhone og Android. CC BY-SA-filene krever kreditering — den står på dyrevalg-skjermen i appen og må bli stående.

De fire t-remse-øvelsene (`tda`, `tde`, `tdipp`, `tdetti`) har ingen fri kilde og må spilles inn med stemme.

## Opptak som mangler (t-remsene)

Spilles inn med voksenstemme, samme stemme i alle fire. Rolig tempo, tydelig t-d-overgang, ca. 20–30 cm fra munnen, stille rom, ingen musikk.

| Fil | Si | Lengde |
| --- | --- | --- |
| `tda.m4a` | «t-da, t-da, t-da» — tre tydelige repetisjoner med kort pause | 2–3 s |
| `tde.m4a` | «t-de, t-de, t-de» | 2–3 s |
| `tdipp.m4a` | «t-dipp, t-dapp, t-desko» | 2–4 s |
| `tdetti.m4a` | «t-detti, t-detti-en, t-detti-to, t-detti-tre» | 4–7 s |

Format: m4a (AAC), mono, 44,1 eller 48 kHz. Trimming og nivå justeres etterpå — ta gjerne med et par sekunder stillhet i starten og slutten. Legg filene i `public/audio/` med nøyaktig disse navnene.
