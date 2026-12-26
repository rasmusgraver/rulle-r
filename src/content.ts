export type Level = 0 | 1 | 2 | 3;

export type Animal = {
  id: string;
  name: string;
  emoji: string;
  special?: number; // unlock at N completed days
};

export const ANIMALS: Animal[] = [
  { id: "cocker", name: "Cocker spaniel", emoji: "🐶" },
  { id: "corgi", name: "Corgi", emoji: "🐕" },
  { id: "puddel", name: "Puddel", emoji: "🐩" },
  { id: "katt", name: "Katt", emoji: "🐱" },
  { id: "kanin", name: "Kanin", emoji: "🐰" },
  { id: "hamster", name: "Hamster", emoji: "🐹" },
  { id: "papegoye", name: "Papegøye", emoji: "🦜" },
  { id: "undulat", name: "Undulat", emoji: "🐦" },
  { id: "marsvin", name: "Marsvin", emoji: "🐿️" },
  { id: "koala", name: "Koala", emoji: "🐨", special: 10 },
  { id: "delfin", name: "Delfin", emoji: "🐬", special: 25 },
  { id: "flamingo", name: "Flamingo", emoji: "🦩", special: 50 },
  { id: "enhjorning", name: "Enhjørning", emoji: "🦄", special: 75 },
];

export const DEFAULT_ANIMAL = "corgi";

export type Exercise = {
  id: string;
  block: 1 | 2 | 3;
  seconds: number;
  title: string;
  instruction: string;
  emoji: string;
  audio?: string;
  words?: Record<Level, string[]>;
  slow?: boolean;
  /** Øvelsen vises først fra og med denne dagen. */
  minDay?: number;
  /** Enklere øvelse som brukes i samme tidsluke før minDay. */
  early?: Exercise;
};

const W = (w: string[]) => ({ 0: w, 1: w, 2: w, 3: w } as Record<Level, string[]>);

/** Nivå 0: samme ord, men d i stedet for r (t-doll, f-dosk …). */
const WD = (zero: string[], rest: string[]) =>
  ({ 0: zero, 1: rest, 2: rest, 3: rest } as Record<Level, string[]>);

// Nivå 0 (dag 1–20): ingen ekte r — d trer inn i stedet.
const D_FORST: Exercise = {
  id: "d-forst",
  block: 3,
  seconds: 10,
  title: "D først",
  instruction: "Si ordet etter meg, tre ganger!",
  emoji: "🚗",
  words: W(["do", "dis", "dive", "dygg", "datt", "dull"]),
};

const D_VOKAL: Exercise = {
  id: "d-vokal",
  block: 3,
  seconds: 10,
  title: "D + vokal",
  instruction: "Si da, de, di, do, du — tre ganger!",
  emoji: "🎈",
  words: W(["da", "de", "di", "do", "du"]),
};

const D_MINE_ORD: Exercise = {
  id: "mine-ord-d",
  block: 3,
  seconds: 10,
  title: "Mine ord",
  instruction: "Be en voksen si ordet. Si etter, tre ganger!",
  emoji: "⭐",
  words: W(["do", "dis", "dull"]),
};

// Dag 21–50: enkle varianter med r i forlyd og trill i stavelser, uten r i
// utlyd eller r+s.
const EARLY_R_FORST: Exercise = {
  id: "r-forst",
  block: 3,
  seconds: 10,
  title: "R først",
  instruction: "Si ordet etter meg, tre ganger!",
  emoji: "🚗",
  minDay: 21,
  early: D_FORST,
  words: W(["ro", "ris", "rive", "rygg", "ratt", "rull"]),
};

const EARLY_R_VOKAL: Exercise = {
  id: "r-vokal",
  block: 3,
  seconds: 10,
  title: "R + vokal",
  instruction: "Si ra, re, ri, ro, ru — tre ganger!",
  emoji: "🎈",
  minDay: 21,
  early: D_VOKAL,
  words: W(["ra", "re", "ri", "ro", "ru"]),
};

const EARLY_MINE_ORD: Exercise = {
  id: "mine-ord-enkel",
  block: 3,
  seconds: 10,
  title: "Mine ord",
  instruction: "Be en voksen si ordet. Si etter, tre ganger!",
  emoji: "⭐",
  minDay: 21,
  early: D_MINE_ORD,
  words: W(["ro", "ris", "rull"]),
};

export const EXERCISES: Exercise[] = [
  // Blokk 1 — taleforberedelse, 8 × 15 s
  {
    id: "tungeheisen",
    block: 1,
    seconds: 15,
    title: "Tungeheisen",
    instruction: "La tungespissen peke opp bak de øverste tennene. Opp og ned fem ganger.",
    emoji: "👅",
  },
  {
    id: "nesa",
    block: 1,
    seconds: 15,
    title: "Nesa",
    instruction: "Stikk tungespissen opp mot nesetippen og ned igjen. Fem ganger.",
    emoji: "👃",
  },
  {
    id: "skala",
    block: 1,
    seconds: 15,
    title: "Skåla",
    instruction: "Lag en skål med tunga: midten ned, kantene opp. Hold i tre sekunder.",
    emoji: "🥣",
  },
  {
    id: "skala-i-taket",
    block: 1,
    seconds: 15,
    title: "Skåla i taket",
    instruction: "Fest tungekantene mot jekslene oppe og legg tungespissen bak fortennene. Hold mens jeg teller til fem.",
    emoji: "🦷",
  },
  {
    id: "motorsykkelen",
    block: 1,
    seconds: 15,
    title: "Motorsykkelen",
    instruction: "Blås mellom leppene så de vibrerer: brrrrrr! Hvem kan brumme lengst?",
    emoji: "🏍️",
    audio: "brrr",
  },
  {
    id: "traktoren",
    block: 1,
    seconds: 15,
    title: "Traktoren",
    instruction: "Stikk tunga litt ut mellom leppene og blås: prrrrrr! Kjenner du at det kiler?",
    emoji: "🚜",
    audio: "prrr",
  },
  {
    id: "klikkeknappen",
    block: 1,
    seconds: 15,
    title: "Klikkeknappen",
    instruction: "Lag klikkelyd med tunga mot ganen tre ganger. Siste gang: hold tunga der oppe og pust inn gjennom nesa.",
    emoji: "🫧",
  },

  // Blokk 2 — lyd og remser, 4 × 20 s
  {
    id: "tda-rekken",
    block: 2,
    seconds: 19,
    title: "T-da-rekken",
    instruction: "Si t-da-t-da-t-da i ett, uten pause, med godt trykk. Så lenge du klarer!",
    emoji: "🎵",
    audio: "tda",
  },
  {
    id: "tdi-tdo",
    block: 2,
    seconds: 19,
    title: "T-di-tdo",
    instruction: "Si t-di, t-di, t-do, t-do — samme gode trykk, så mange ganger du klarer!",
    emoji: "🎵",
    audio: "tdi",
  },
  {
    id: "vokalgarasjen",
    block: 2,
    seconds: 19,
    title: "Vokalgarasjen",
    instruction: "Si t-de-t-de-t-de. Nå bytter vi vokal!",
    emoji: "🔤",
    audio: "tde",
  },
  {
    id: "tdipp",
    block: 2,
    seconds: 19,
    title: "T-dipp t-dapp",
    instruction: "T-dipp, t-dapp, t-desko — gjenta tre ganger, fortere og fortere!",
    emoji: "🥁",
    audio: "tdipp",
  },
  {
    id: "trollsprak",
    block: 2,
    seconds: 19,
    title: "Trollspråk-telling",
    instruction: "Tell på trollspråk: t-detti, t-detti-en, t-detti-to, t-detti-tre!",
    emoji: "🧌",
    audio: "tdetti",
  },

  // Blokk 3 — ord, 10 × 10 s
  {
    id: "tr",
    block: 3,
    seconds: 10,
    title: "TR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🛤️",
    words: {
      0: ["t-dapp", "t-de", "t-due", "t-dikk", "t-doll", "t-domme"],
      1: ["t-dapp", "t-dre", "t-daktor", "t-dikk", "t-doll", "t-domme"],
      2: ["trapp", "tre", "traktor", "trikk", "troll", "tromme"],
      3: ["trapp", "tre", "traktor", "trikk", "troll", "tromme"],
    },
  },
  {
    id: "dr",
    block: 3,
    seconds: 10,
    title: "DR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🍇",
    words: {
      0: ["d-due", "d-dage", "d-dåpe", "d-donning", "d-dikke", "d-dible"],
      1: ["d-due", "d-dage", "d-dåpe", "d-donning", "d-dikke", "d-dible"],
      2: ["drue", "drage", "dråpe", "dronning", "drikke", "drible"],
      3: ["drue", "drage", "dråpe", "dronning", "drikke", "drible"],
    },
  },
  {
    id: "br",
    block: 3,
    seconds: 10,
    title: "BR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🌉",
    words: WD(
      ["b-do", "b-død", "b-dille", "b-dannbil", "b-dokkoli", "b-dumle"],
      ["bro", "brød", "bror", "briller", "brannbil", "brokkoli"],
    ),
  },
  {
    id: "fr",
    block: 3,
    seconds: 10,
    title: "FR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🐸",
    words: WD(
      ["f-dosk", "f-dukt", "f-dø", "f-dedag", "f-disk", "f-disø"],
      ["frosk", "frukt", "frø", "fredag", "frimerke", "frisør"],
    ),
  },
  {
    id: "gr",
    block: 3,
    seconds: 10,
    title: "GR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🐷",
    words: WD(
      ["g-dis", "g-dess", "g-dønn", "g-døt", "g-dotte", "g-då"],
      ["gris", "gress", "grønn", "grøt", "grotte", "grå"],
    ),
  },
  {
    id: "kr",
    block: 3,
    seconds: 10,
    title: "KR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🐊",
    words: WD(
      ["k-dokodille", "k-dabbe", "k-dåke", "k-done", "k-ditt", "k-dok"],
      ["krokodille", "krabbe", "kråke", "krone", "kritt", "krok"],
    ),
  },
  {
    id: "pr",
    block: 3,
    seconds: 10,
    title: "PR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "👑",
    words: WD(
      ["p-dins", "p-dinsesse", "p-desang", "p-dopp", "p-dopell", "p-demie"],
      ["prins", "prinsesse", "presang", "propp", "propell", "premie"],
    ),
  },
  {
    id: "r-slutt",
    block: 3,
    seconds: 10,
    title: "R til slutt",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "👨",
    minDay: 51,
    early: EARLY_R_FORST,
    words: {
      0: ["do", "dis", "dive", "dygg", "datt", "dull"],
      1: ["ro", "ris", "rive", "rygg", "ratt", "rull"],
      2: ["far", "mor", "bær", "hår", "dør", "sur"],
      3: ["far", "mor", "bær", "hår", "dør", "sur"],
    },
  },
  {
    id: "r-s",
    block: 3,
    seconds: 10,
    title: "R + S",
    instruction: "Si ordet sakte og tydelig, tre ganger!",
    emoji: "🎂",
    minDay: 51,
    early: EARLY_R_VOKAL,
    words: {
      0: ["da", "de", "di", "do", "du"],
      1: ["ra", "re", "ri", "ro", "ru"],
      2: ["bursdag", "børste", "fersken", "kirsebær", "marsipan", "kors"],
      3: ["bursdag", "børste", "fersken", "kirsebær", "marsipan", "kors"],
    },
    slow: true,
  },
  {
    id: "mine-ord",
    block: 3,
    seconds: 10,
    title: "Mine ord",
    instruction: "Be en voksen si ordet. Si etter, tre ganger!",
    emoji: "⭐",
    minDay: 51,
    early: EARLY_MINE_ORD,
    words: {
      0: ["do", "dis", "dull"],
      1: ["ro", "ris", "rull"],
      2: ["rose", "traktor", "troll"],
      3: ["rose", "traktor", "troll"],
    },
  },
];

export const BLOCK1 = EXERCISES.filter((e) => e.block === 1);
export const BLOCK2 = EXERCISES.filter((e) => e.block === 2);
export const BLOCK3 = EXERCISES.filter((e) => e.block === 3);

export const TOTAL_SECONDS = 300;
export type CurrentExercise = {
  ex: Exercise;
  index: number;
  block: 1 | 2 | 3;
  total: number;
};

export const BLOCK1_END_MS = BLOCK1.length * 15_000;
export const BLOCK2_END_MS = BLOCK1_END_MS + BLOCK2.length * 19_000;

export function currentExercise(ms: number): CurrentExercise {
  if (ms < BLOCK1_END_MS) {
    const i = Math.min(BLOCK1.length - 1, Math.floor(ms / 15_000));
    return { ex: BLOCK1[i], index: i, block: 1, total: BLOCK1.length };
  }
  if (ms < BLOCK2_END_MS) {
    const i = Math.min(BLOCK2.length - 1, Math.floor((ms - BLOCK1_END_MS) / 19_000));
    return { ex: BLOCK2[i], index: i, block: 2, total: BLOCK2.length };
  }
  const i = Math.min(BLOCK3.length - 1, Math.floor((ms - BLOCK2_END_MS) / 10_000));
  return { ex: BLOCK3[i], index: i, block: 3, total: BLOCK3.length };
}

export function levelForDay(day: number): Level {
  if (day <= 20) return 0;
  if (day <= 50) return 1;
  if (day <= 70) return 2;
  return 3;
}

/** Bytter til enklere varianter så lenge dagen er før øvelsens minDay. */
export function exerciseForDay(ex: Exercise, day: number): Exercise {
  let cur = ex;
  while (cur.minDay !== undefined && day < cur.minDay && cur.early) {
    cur = cur.early;
  }
  return cur;
}

/** Roterer ordsettet slik at samme dag i løpet ikke gir identisk rekkefølge. */
export function wordsForDay(ex: Exercise, day: number, level: Level): string[] {
  if (!ex.words) return [];
  const list = ex.words[level];
  const shift = day % list.length;
  return [...list.slice(shift), ...list.slice(0, shift)];
}

export type GiftItem = { id: string; emoji: string; name: string };

/** Tingene som kan komme ut av en åpnet gave. */
export const GIFT_ITEMS: GiftItem[] = [
  { id: "bil", emoji: "🚗", name: "Bil" },
  { id: "sykkel", emoji: "🚲", name: "Sykkel" },
  { id: "palme", emoji: "🌴", name: "Palme" },
  { id: "iskrem", emoji: "🍦", name: "Iskrem" },
  { id: "ball", emoji: "⚽", name: "Ball" },
  { id: "drage", emoji: "🪁", name: "Drage" },
  { id: "ballong", emoji: "🎈", name: "Ballong" },
  { id: "bamse", emoji: "🧸", name: "Bamse" },
  { id: "rakett", emoji: "🚀", name: "Rakett" },
  { id: "seilbat", emoji: "⛵", name: "Seilbåt" },
  { id: "gitar", emoji: "🎸", name: "Gitar" },
  { id: "dinosaur", emoji: "🦖", name: "Dinosaur" },
  { id: "pizza", emoji: "🍕", name: "Pizza" },
  { id: "regnbue", emoji: "🌈", name: "Regnbue" },
  { id: "skilpadde", emoji: "🐢", name: "Skilpadde" },
  { id: "kake", emoji: "🎂", name: "Kake" },
];

export type Gift = { id: string; day: number; cost: number };

/** Gaver langs veien: hver tredje dag, 20 og 30 stjerner om hverandre. */
export const GIFTS: Gift[] = Array.from({ length: 30 }, (_, i) => ({
  id: `g${i + 1}`,
  day: 3 + i * 3,
  cost: i % 2 === 0 ? 20 : 30,
}));
