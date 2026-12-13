import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BLOCK1,
  BLOCK2,
  BLOCK3,
  EXERCISES,
  TOTAL_SECONDS,
  currentExercise,
  levelForDay,
  wordsForDay,
} from "../src/content.ts";

test("innholdsstrukturen følger opplegget: 8 + 4 + 10 øvelser = 300 s", () => {
  assert.equal(BLOCK1.length, 8);
  assert.equal(BLOCK2.length, 4);
  assert.equal(BLOCK3.length, 10);
  assert.equal(TOTAL_SECONDS, 8 * 15 + 4 * 20 + 10 * 10);
  assert.equal(EXERCISES.length, 22);
});

test("currentExercise følger blokkene på grensene", () => {
  const first = currentExercise(0);
  assert.equal(first.block, 1);
  assert.equal(first.ex.id, "tungeheisen");
  assert.equal(first.index, 0);

  assert.equal(currentExercise(119_999).ex.id, "drrr");
  const b2 = currentExercise(120_000);
  assert.equal(b2.block, 2);
  assert.equal(b2.ex.id, "tda-rekken");

  assert.equal(currentExercise(139_999).ex.id, "tda-rekken");
  assert.equal(currentExercise(140_000).ex.id, "vokalgarasjen");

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

test("levelForDay deler dagene i 1–30, 31–70, 71–100", () => {
  assert.equal(levelForDay(1), 1);
  assert.equal(levelForDay(30), 1);
  assert.equal(levelForDay(31), 2);
  assert.equal(levelForDay(70), 2);
  assert.equal(levelForDay(71), 3);
  assert.equal(levelForDay(100), 3);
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
