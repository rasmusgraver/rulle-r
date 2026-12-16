export type Level = 1 | 2 | 3;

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

const W = (w: string[]) => ({ 1: w, 2: w, 3: w } as Record<Level, string[]>);

// Enkle varianter for de tre siste lukene fram til dag 50: r i forlyd og
// trill i stavelser, uten r i utlyd eller r+s.
const EARLY_R_FORST: Exercise = {
  id: "r-forst",
  block: 3,
  seconds: 10,
  title: "R først",
  instruction: "Si ordet etter meg, tre ganger!",
  emoji: "🚗",
  words: W(["ro", "ris", "rive", "rygg", "ratt", "rull"]),
};

const EARLY_R_VOKAL: Exercise = {
  id: "r-vokal",
  block: 3,
  seconds: 10,
  title: "R + vokal",
  instruction: "Si ra, re, ri, ro, ru — tre ganger!",
  emoji: "🎈",
  words: W(["ra", "re", "ri", "ro", "ru"]),
};

const EARLY_MINE_ORD: Exercise = {
  id: "mine-ord-enkel",
  block: 3,
  seconds: 10,
  title: "Mine ord",
  instruction: "Be en voksen si ordet. Si etter, tre ganger!",
  emoji: "⭐",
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
  {
    id: "drrr",
    block: 1,
    seconds: 15,
    title: "Drrr-traktoren",
    instruction: "Si drrrrrrrr med stemme, som en traktor som kjører.",
    emoji: "🚛",
    audio: "drrr",
  },

  // Blokk 2 — lyd og remser, 4 × 20 s
  {
    id: "tda-rekken",
    block: 2,
    seconds: 20,
    title: "T-da-rekken",
    instruction: "Si t-da-t-da-t-da i ett, uten pause, med godt trykk. Så lenge du klarer!",
    emoji: "🎵",
    audio: "tda",
  },
  {
    id: "vokalgarasjen",
    block: 2,
    seconds: 20,
    title: "Vokalgarasjen",
    instruction: "Si t-de-t-de-t-de. Nå bytter vi vokal!",
    emoji: "🔤",
    audio: "tde",
  },
  {
    id: "tdipp",
    block: 2,
    seconds: 20,
    title: "T-dipp t-dapp",
    instruction: "T-dipp, t-dapp, t-desko — gjenta tre ganger, fortere og fortere!",
    emoji: "🥁",
    audio: "tdipp",
  },
  {
    id: "trollsprak",
    block: 2,
    seconds: 20,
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
    words: W(["bro", "brød", "bror", "briller", "brannbil", "brokkoli"]),
  },
  {
    id: "fr",
    block: 3,
    seconds: 10,
    title: "FR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🐸",
    words: W(["frosk", "frukt", "frø", "fredag", "frimerke", "frisør"]),
  },
  {
    id: "gr",
    block: 3,
    seconds: 10,
    title: "GR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🐷",
    words: W(["gris", "gress", "grønn", "grøt", "grotte", "grå"]),
  },
  {
    id: "kr",
    block: 3,
    seconds: 10,
    title: "KR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "🐊",
    words: W(["krokodille", "krabbe", "kråke", "krone", "kritt", "krok"]),
  },
  {
    id: "pr",
    block: 3,
    seconds: 10,
    title: "PR-ord",
    instruction: "Si ordet etter meg, tre ganger!",
    emoji: "👑",
    words: W(["prins", "prinsesse", "presang", "propp", "propell", "premie"]),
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
export const BLOCK2_END_MS = BLOCK1_END_MS + BLOCK2.length * 20_000;

export function currentExercise(ms: number): CurrentExercise {
  if (ms < BLOCK1_END_MS) {
    const i = Math.min(BLOCK1.length - 1, Math.floor(ms / 15_000));
    return { ex: BLOCK1[i], index: i, block: 1, total: BLOCK1.length };
  }
  if (ms < BLOCK2_END_MS) {
    const i = Math.min(BLOCK2.length - 1, Math.floor((ms - BLOCK1_END_MS) / 20_000));
    return { ex: BLOCK2[i], index: i, block: 2, total: BLOCK2.length };
  }
  const i = Math.min(BLOCK3.length - 1, Math.floor((ms - BLOCK2_END_MS) / 10_000));
  return { ex: BLOCK3[i], index: i, block: 3, total: BLOCK3.length };
}

export function levelForDay(day: number): Level {
  if (day <= 50) return 1;
  if (day <= 70) return 2;
  return 3;
}

/** Bytter til den enkle varianten så lenge dagen er før øvelsens minDay. */
export function exerciseForDay(ex: Exercise, day: number): Exercise {
  if (ex.minDay !== undefined && day < ex.minDay && ex.early) return ex.early;
  return ex;
}

/** Roterer ordsettet slik at samme dag i løpet ikke gir identisk rekkefølge. */
export function wordsForDay(ex: Exercise, day: number, level: Level): string[] {
  if (!ex.words) return [];
  const list = ex.words[level];
  const shift = day % list.length;
  return [...list.slice(shift), ...list.slice(0, shift)];
}
