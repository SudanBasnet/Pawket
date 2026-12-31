import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "@/database/schema";
import { encode, decode, csv } from "@/services/backup/format";
test("strict backup round trip, invalid references, duplicate IDs and CSV quoting", () => {
  const w = initial();
  w.settings.ready = true;
  w.transactions.push({
    id: "abc",
    kind: "Income",
    category: "income-gift",
    amount: 505,
    currency: "AUD",
    date: "2024-02-29T11:10",
    note: '=SUM("a",2)',
  });
  const json = encode(w);
  assert.deepEqual(decode(json).wallet, w);
  for (const bad of [
    "{}",
    json.replace('"version":1', '"version":2'),
    json.replace("2024-02-29", "2023-02-29"),
    json.replace("505", "5.55").replace('"amount":505', '"amount":5.55'),
    json.replaceAll("income-gift", "unknown"),
  ])
    assert.throws(() => decode(bad));
  assert.ok(csv(w).includes(`"'=SUM(""a"",2)"`));
  w.transactions.push(w.transactions[0]);
  assert.throws(() => decode(encode(w)));
});
