import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  completedCount,
  computeDays,
  dateForDay,
  diffDays,
  isAnimalUnlocked,
  isProgramLocked,
  moneyFor,
  outstandingDays,
  wordIndexFor,
} from "../src/logic.ts";

const install = "2026-12-05";

test("dag 1 er installasjonsdagen, dag 100 er 99 dager senere", () => {  assert.equal(dateForDay(install, 1), "2026-12-05");
  assert.equal(dateForDay(install, 100), addDays(install, 99));
});

test("bare dagens dag er tilgjengelig på dag 1", () => {
  const days = computeDays(install, "2026-12-05", {});
  assert.equal(days[0].status, "available");
  assert.equal(days[1].status, "locked");
  assert.equal(isProgramLocked(days), false);
});

test("tre utestående dager er lov, fire låser appen", () => {
  const three = computeDays(install, "2026-12-07", {});
  assert.equal(outstandingDays(three).length, 3);
  assert.equal(isProgramLocked(three), false);

  const four = computeDays(install, "2026-12-08", {});
  assert.equal(outstandingDays(four).length, 4);
  assert.equal(isProgramLocked(four), true);
});

test("belønning er 5 kr per unik fullført dag", () => {
  assert.equal(moneyFor({}), 0);
  assert.equal(moneyFor({ 1: "x", 2: "y" }), 10);
  const hundred = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [i + 1, "x"]));
  assert.equal(moneyFor(hundred), 500);
});

test("fullført dag teller ikke som utestående", () => {
  const days = computeDays(install, "2026-12-05", { 1: "x" });
  assert.equal(days[0].status, "completed");
  assert.equal(outstandingDays(days).length, 0);
});

test("datoer holder over årsskifte og sommertid", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-28", 1), "2027-03-29");
  assert.equal(addDays("2027-10-31", 1), "2027-11-01");
});

test("diffDays teller hele kalenderdager, også negativt og over årsskifte", () => {
  assert.equal(diffDays("2026-12-05", "2026-12-05"), 0);
  assert.equal(diffDays("2026-12-05", "2026-12-07"), 2);
  assert.equal(diffDays("2026-12-07", "2026-12-05"), -2);
  assert.equal(diffDays("2026-12-31", "2027-01-01"), 1);
  assert.equal(diffDays("2027-03-28", "2027-10-31"), 217);
});

test("completedCount teller unike fullførte dager", () => {
  assert.equal(completedCount({}), 0);
  assert.equal(completedCount({ 1: "x", 2: "y", 3: "z" }), 3);
  const hundred = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [i + 1, "x"]));
  assert.equal(completedCount(hundred), 100);
});

test("isAnimalUnlocked låser spesialdyr på milepæler", () => {
  assert.equal(isAnimalUnlocked(undefined, 0), true);
  assert.equal(isAnimalUnlocked(10, 0), false);
  assert.equal(isAnimalUnlocked(10, 9), false);
  assert.equal(isAnimalUnlocked(10, 10), true);
  assert.equal(isAnimalUnlocked(10, 50), true);
});
test("ordøvelsene bytter ord hvert femte sekund", () => {
  assert.equal(wordIndexFor(0, 3), 0);
  assert.equal(wordIndexFor(4999, 3), 0);
  assert.equal(wordIndexFor(5000, 3), 1);
  assert.equal(wordIndexFor(9999, 3), 1);
  assert.equal(wordIndexFor(10000, 3), 2);
  assert.equal(wordIndexFor(15000, 3), 0);
  assert.equal(wordIndexFor(5000, 0), 0);
});

test("stjerner: én per skjerm og 22 per fullført økt", async () => {
  const { STARS_PER_DAY, starsForCompleted } = await import("../src/logic.ts");
  const { BLOCK1, BLOCK2, BLOCK3 } = await import("../src/content.ts");
  assert.equal(BLOCK1.length + BLOCK2.length + BLOCK3.length, STARS_PER_DAY);
  assert.equal(starsForCompleted({}), 0);
  assert.equal(starsForCompleted({ 1: "x", 2: "y" }), 44);
});

test("gavevalg: ubrukte ting først, så runde rundt igjen", async () => {
  const { pickGiftItem } = await import("../src/logic.ts");
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.equal(pickGiftItem(items, [], 0).id, "a");
  assert.equal(pickGiftItem(items, ["a"], 0).id, "b");
  assert.equal(pickGiftItem(items, ["a", "b"], 0.99).id, "c");
  assert.equal(pickGiftItem(items, ["a", "b", "c"], 0).id, "a");
  assert.equal(pickGiftItem(items, [], Number.NaN).id, "a");
});

test("gave kan bare åpnes med nok stjerner", async () => {
  const { canOpenGift } = await import("../src/logic.ts");
  assert.equal(canOpenGift(19, 20), false);
  assert.equal(canOpenGift(20, 20), true);
  assert.equal(canOpenGift(29, 30), false);
});
