# RulleR

PWA for ett barn som øver på norsk rulle-R: 100 treningsdager, nøyaktig fem minutter per økt, 5 kr per fullført dag.

- Ingen innlogging, ingen backend, ingen sky. All fremgang ligger i IndexedDB på enheten.
- Installeres på Hjem-skjermen på iPhone; appen nekter å starte dag 1 før den er installert (Safari og installert PWA har separate lagre).
- Mikrofon er ikke i bruk. Modell-lyd spilles fra `public/audio/` når klippene finnes; uten dem fungerer økta som tekst + figur.
- Stjerner: én per skjerm i økta (22 per fullført dag). Stjernene er permanente og vises på hovedskjermen. Langs veien ligger 30 innpakkede gaver (20 eller 30 stjerner) som åpnes med røysky, lyd og en tilfeldig ting (bil, sykkel, palme …) på samme sted. Tingene deles ut én gang hver før de kan komme på nytt; koster og innhold ligger i `src/content.ts`.

## Utvikling

```bash
npm install
npm run dev     # http://localhost:5173/rulle-r/
npm run build
npm test        # logikk: dager, låseregel, belønning
```

Deploy skjer automatisk til GitHub Pages fra `main`.

## Innhold

Øktstrukturen (8 × 15 s taleforberedelse, 4 × 20 s lyd/remse, 10 × 10 s ord = 300 s) og ordlistene bygger på en gjennomgang av ASHA, Statped, Lillestrøm kommunes R-hefte og Trondheim kommunes D-metode. Se `docs/opplegg.md`.
