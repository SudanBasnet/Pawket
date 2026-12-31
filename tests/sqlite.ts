import { DatabaseSync } from "node:sqlite";
import type { Database } from "@/database/migrations";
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
