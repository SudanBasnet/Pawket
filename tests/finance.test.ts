import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "@/database/schema";
import {
  ledger,
  parseMoney,
  decimal,
  money,
  shift,
  streak,
  totals,
} from "@/features/finance";
test("exact amounts and formatting", () => {
  assert.equal(parseMoney("1234567890.01", "AUD"), 123456789001);
  assert.equal(decimal(123456789001, "AUD"), "1234567890.01");
  assert.equal(money(-120002, "AUD"), "−$1,200.02");
  for (const s of ["", "1.234", "1e3", "-1", "10000000000", "NaN"])
    assert.equal(parseMoney(s, "AUD"), null);
  assert.equal(parseMoney("1.00", "JPY"), null);
  assert.equal(totals([]).rate, 0);
});
test("calendar and ledger boundaries", () => {
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
  assert.equal(streak(["2024-12-31", "2025-01-01"], "2025-01-01"), 2);
  const w = initial();
  w.transactions = ["2024-12-31T23:59", "2025-01-01T00:00"].map((date, i) => ({
    id: "t" + i,
    kind: "Expense",
    category: "expense-food",
    amount: 123,
    date,
    currency: "AUD",
    note: "",
  }));
  const a = ledger(w, "2025-01-01");
  assert.equal(a.balance, -246);
  assert.equal(a.month.expense, 123);
  w.settings.currency = "USD";
  assert.equal(ledger(w).balance, 0);
});
