import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import assert from "node:assert/strict";
import type { Database } from "@/database/migrations";
import { repository } from "@/database/repositories/wallet";
import { ledger } from "@/features/finance";
export function connection(sql = new DatabaseSync(":memory:")): Database {
  return {
    execSync: (s) => sql.exec(s),
    getAllSync: <T>(s: string) => sql.prepare(s).all() as T[],
    runSync: (s, ...args) => sql.prepare(s).run(...args),
    withTransactionSync: (fn) => {
      sql.exec("BEGIN");
      try {
        fn();
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
test("migration, seed, insert, reload, edit, rollback and delete", () => {
  const db = connection(),
    repo = repository(db);
  const w = repo.load();
  assert.equal(w.categories.length, 19);
  assert.equal(w.transactions.length, 0);
  const saved = repo.save(
    {
      ...w,
      transactions: [
        {
          id: "a",
          currency: "AUD",
          category: "income-salary",
          kind: "Income",
          date: "2026-11-01T16:00",
          note: "O'Brien",
          amount: 301,
        },
      ],
    },
    w,
  );
  assert.deepEqual(repository(db).load(), saved);
  const edited = repo.save(
    { ...saved, transactions: [{ ...saved.transactions[0], amount: 100 }] },
    saved,
  );
  assert.equal(ledger(repo.load()).balance, 100);
  assert.throws(() =>
    repo.save({
      ...w,
      user_achievements: [{ id: "missing", date: "2025-01-01" }],
    }),
  );
  assert.deepEqual(repo.load(), edited);
  repo.save({ ...edited, transactions: [] }, edited);
  assert.deepEqual(repo.load(), w);
});
