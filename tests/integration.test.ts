import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connection } from "./sqlite";
import { repository } from "@/database/repositories/wallet";
import { sampleWallet } from "@/database/demo";
import { encode, decode } from "@/services/backup/format";
import { initial, schema } from "@/database/schema";
import { reward, badges } from "@/features/achievements";
import { ledger, day, shift, parseMoney } from "@/features/finance";
import { temperament } from "@/features/cat/engine";
test("file-backed reload, full backup, failed replacement and reset", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "pawket-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "wallet.db");
  let db = new DatabaseSync(file);
  const ids = badges.map((x) => x.id);
  const repo = repository(connection(db), ids);
  const blank = repo.load();
  const snapshot = reward(sampleWallet()).wallet;
  const saved = repo.save(snapshot, blank);
  const backup = encode(saved);
  db.close();
  db = new DatabaseSync(file);
  const reopened = repository(connection(db), ids);
  assert.deepEqual(reopened.load(), saved);
  db.exec(
    "CREATE TRIGGER fail_restore BEFORE INSERT ON transactions BEGIN SELECT RAISE(ABORT, 'rollback'); END",
  );
  const replacement = decode(backup).wallet;
  replacement.cat_profile.name = "Another cat";
  assert.throws(() => reopened.save(replacement));
  assert.deepEqual(reopened.load(), saved);
  db.exec("DROP TRIGGER fail_restore");
  reopened.save(initial());
  assert.deepEqual(reopened.load(), blank);
  reopened.save(decode(backup).wallet);
  assert.deepEqual(reopened.load(), saved);
  db.close();
});
test("large amounts remain exact and unsafe totals fail before writes", () => {
  const large = parseMoney("9999999999.99", "AUD")!;
  const w = sampleWallet();
  w.transactions = [{ ...w.transactions[0], amount: large }];
  assert.equal(ledger(w).balance, large + 32500);
  assert.throws(() =>
    schema.parse({
      ...w,
      transactions: [{ ...w.transactions[0], amount: 1.01 }],
    }),
  );
  const db = new DatabaseSync(":memory:"),
    repo = repository(connection(db));
  const original = repo.load();
  w.transactions = Array.from({ length: 9010 }, (_, i) => ({
    ...w.transactions[0],
    id: "r" + i,
  }));
  assert.throws(() => repo.save(w, original));
  assert.deepEqual(repo.load(), original);
  db.close();
});
test("calendar streaks, budget mood, over-limit spending and withdrawals", () => {
  const w = sampleWallet();
  w.daily_activity = Array.from({ length: 30 }, (_, i) => ({
    id: shift(day(), -i),
  }));
  w.budgets[0].amount = 1000;
  assert.equal(temperament(w, 12), "Concerned");
  assert.ok(ledger(w).budget!.left < 0);
  const before = ledger(w).balance;
  w.savings_contributions.push({
    goal: "trip",
    id: "withdraw",
    amount: -55000,
    date: day(),
  });
  assert.equal(ledger(w).goals[0].saved, 23000);
  assert.equal(ledger(w).balance, before);
  const awards = reward(w).unlocked.map((x) => x.id);
  assert.ok(
    awards.includes("month") &&
      awards.includes("week") &&
      awards.includes("100") &&
      !awards.includes("500"),
  );
});
test("newer SQLite schemas are preserved", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA user_version=99");
  assert.throws(() => repository(connection(db)).load(), /Newer database/);
  db.close();
});
