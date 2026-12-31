import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "@/database/schema";
import { reward, rank } from "@/features/achievements";
import { count } from "@/features/cat/engine";
test("awards are idempotent, cosmetic and currency specific", () => {
  const w = initial();
  w.transactions.push({
    id: "t",
    kind: "Income",
    category: "income-salary",
    note: "",
    amount: 50000,
    date: "2026-12-12T15:00",
    currency: "AUD",
  });
  w.budgets.push({
    id: "b",
    category: null,
    amount: 8000,
    threshold: 80,
    currency: "AUD",
    since: "2026-12-01",
  });
  const next = reward(
    count(w, { taps: 100, legendary: 1 }),
    "2027-01-01",
  ).wallet;
  assert.equal(reward(next, "2027-01-01").unlocked.length, 0);
  assert.equal(rank(next).earned.has("budget"), true);
  assert.equal(rank(next).earned.has("100"), false);
  assert.ok(rank(next).xp > 0);
  assert.equal(next.transactions, w.transactions);
  assert.equal(next.budgets, w.budgets);
});
