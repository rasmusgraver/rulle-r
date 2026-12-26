import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BLOCK1,
  BLOCK2,
  BLOCK3,
  EXERCISES,
  TOTAL_SECONDS,
  currentExercise,
  exerciseForDay,
  levelForDay,
  wordsForDay,
} from "../src/content.ts";

test("innholdsstrukturen følger opplegget: 7 + 5 + 10 øvelser = 300 s", () => {
  assert.equal(BLOCK1.length, 7);
  assert.equal(BLOCK2.length, 5);
  assert.equal(BLOCK3.length, 10);
  assert.equal(TOTAL_SECONDS, 7 * 15 + 5 * 19 + 10 * 10);
  assert.equal(EXERCISES.length, 22);
});

test("currentExercise følger blokkene på grensene", () => {
  const first = currentExercise(0);
  assert.equal(first.block, 1);
  assert.equal(first.ex.id, "tungeheisen");
  assert.equal(first.index, 0);

  assert.equal(currentExercise(104_999).ex.id, "klikkeknappen");
  const b2 = currentExercise(105_000);
  assert.equal(b2.block, 2);
  assert.equal(b2.ex.id, "tda-rekken");

  assert.equal(currentExercise(123_999).ex.id, "tda-rekken");
  assert.equal(currentExercise(124_000).ex.id, "tdi-tdo");
  assert.equal(currentExercise(142_999).ex.id, "tdi-tdo");
  assert.equal(currentExercise(143_000).ex.id, "vokalgarasjen");

  const b3 = currentExercise(200_000);
  assert.equal(b3.block, 3);
  assert.equal(b3.ex.id, "tr");

  const last = currentExercise(TOTAL_SECONDS * 1000 - 1);
  assert.equal(last.ex.id, "mine-ord");
  assert.equal(last.index, 9);
});

test("currentExercise klemmer indeksen innenfor blokken", () => {
  const past = currentExercise(TOTAL_SECONDS * 1000 + 10_000);
  assert.equal(past.ex.id, "mine-ord");
  assert.equal(past.index, 9);
  assert.equal(past.total, 10);
});

test("levelForDay deler dagene i 1–20, 21–50, 51–70, 71–100", () => {
  assert.equal(levelForDay(1), 0);
  assert.equal(levelForDay(20), 0);
  assert.equal(levelForDay(21), 1);
  assert.equal(levelForDay(50), 1);
  assert.equal(levelForDay(51), 2);
  assert.equal(levelForDay(70), 2);
  assert.equal(levelForDay(71), 3);
  assert.equal(levelForDay(100), 3);
});

test("exerciseForDay gir enkle varianter før dag 51 og ekte r-ord etter", () => {
  const rSlutt = EXERCISES.find((e) => e.id === "r-slutt")!;
  const rS = EXERCISES.find((e) => e.id === "r-s")!;
  const mine = EXERCISES.find((e) => e.id === "mine-ord")!;

  assert.equal(exerciseForDay(rSlutt, 20).id, "d-forst");
  assert.equal(exerciseForDay(rSlutt, 21).id, "r-forst");
  assert.equal(exerciseForDay(rSlutt, 50).id, "r-forst");
  assert.equal(exerciseForDay(rSlutt, 51).id, "r-slutt");
  assert.equal(exerciseForDay(rS, 20).id, "d-vokal");
  assert.equal(exerciseForDay(rS, 50).id, "r-vokal");
  assert.equal(exerciseForDay(rS, 51).id, "r-s");
  assert.equal(exerciseForDay(mine, 20).id, "mine-ord-d");
  assert.equal(exerciseForDay(mine, 50).id, "mine-ord-enkel");
  assert.equal(exerciseForDay(mine, 51).id, "mine-ord");

  // Enkle ord i hele den enkle perioden.
  assert.deepEqual(wordsForDay(exerciseForDay(rSlutt, 50), 6, levelForDay(1)), ["ro", "ris", "rive", "rygg", "ratt", "rull"]);
  assert.ok(!wordsForDay(rSlutt, 50, levelForDay(50)).some((w) => w.endsWith("r")));
});

test("nivå 0 bruker d i stedet for r i alle ordøvelser", () => {
  for (const ex of BLOCK3) {
    const words = ex.words![0];
    assert.ok(words.length >= 3, ex.id);
    assert.ok(!words.some((w) => w.includes("r")), `${ex.id}: ${words.join(", ")}`);
  }
});

test("wordsForDay roterer listen per dag og beholder innholdet", () => {
  const tr = EXERCISES.find((e) => e.id === "tr")!;
  const list1 = tr.words![1];

  assert.deepEqual(wordsForDay(tr, 6, 1), list1);
  assert.deepEqual(wordsForDay(tr, 1, 1), [...list1.slice(1), list1[0]]);

  const rotated = wordsForDay(tr, 2, 1);
  assert.equal(rotated.length, list1.length);
  assert.deepEqual([...rotated].sort(), [...list1].sort());

  const level2 = wordsForDay(tr, 1, 2);
  assert.equal(level2.length, tr.words![2].length);
  assert.notDeepEqual(level2, wordsForDay(tr, 1, 1));
});

test("wordsForDay gir tom liste når øvelsen mangler ord", () => {
  const noWords = EXERCISES.find((e) => !e.words)!;
  assert.deepEqual(wordsForDay(noWords, 1, 1), []);
});

test("gavene ligger langs veien med 20 og 30 stjerner", async () => {
  const { GIFTS, GIFT_ITEMS } = await import("../src/content.ts");
  assert.equal(GIFTS.length, 30);
  for (let i = 1; i < GIFTS.length; i++) {
    assert.ok(GIFTS[i].day > GIFTS[i - 1].day);
  }
  assert.equal(GIFTS[0].day, 3);
  assert.equal(GIFTS[GIFTS.length - 1].day, 90);
  assert.ok(GIFTS.every((g) => g.day >= 2 && g.day <= 99));
  assert.ok(GIFTS.every((g) => g.cost === 20 || g.cost === 30));
  assert.equal(new Set(GIFT_ITEMS.map((i) => i.id)).size, GIFT_ITEMS.length);
  assert.ok(GIFT_ITEMS.length >= 12);
});
