import test from "node:test";
import assert from "node:assert/strict";
import { initial, validate } from "@/database/schema";
import { ledger } from "@/features/finance";
import { report, interval } from "@/features/finance/reports";
test("recurring limits, goal transfers and inclusive ranges", () => {
  const w = initial();
  w.budgets.push({
    amount: 100,
    category: "expense-food",
    currency: "AUD",
    threshold: 80,
    since: "2025-12-01",
    id: "limit",
  });
  w.transactions.push({
    id: "tx",
    category: "expense-food",
    kind: "Expense",
    currency: "AUD",
    amount: 80,
    date: "2026-01-01T23:59",
    note: "",
  });
  w.savings_goals.push({
    id: "goal",
    name: "Home",
    icon: "🏠",
    currency: "AUD",
    amount: 500,
    target: null,
    archived: 0,
  });
  w.savings_contributions.push({
    id: "deposit",
    amount: 350,
    date: "2026-01-01",
    goal: "goal",
  });
  const l = ledger(w, "2026-01-01");
  assert.equal(l.budgets[0].percent, 80);
  assert.equal(l.budgets[0].left, 20);
  assert.equal(l.goals[0].percent, 70);
  assert.equal(l.balance, -80);
  assert.equal(interval("Week", "2026-01-01").from, "2025-12-29");
  const r = report(w, "2025-12-31", "2026-01-01");
  assert.equal(r.average, 40);
  assert.equal(r.change, 80);
  assert.equal(r.trend[1].value, -80);
  w.savings_contributions[0].amount = -1;
  assert.throws(() => validate(w));
});
