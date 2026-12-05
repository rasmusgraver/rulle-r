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
