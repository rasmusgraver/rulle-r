import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  computeDays,
  dateForDay,
  isProgramLocked,
  moneyFor,
  outstandingDays,
} from "../src/logic.ts";

const install = "2026-12-05";

test("dag 1 er installasjonsdagen, dag 100 er 99 dager senere", () => {
  assert.equal(dateForDay(install, 1), "2026-12-05");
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