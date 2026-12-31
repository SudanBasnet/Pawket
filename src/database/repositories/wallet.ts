import { migrate, type Database } from "../migrations";
import { initial, schema, validate, type Wallet } from "../schema";
const tables = [
  "settings",
  "cat_profile",
  "categories",
  "transactions",
  "budgets",
  "savings_goals",
  "savings_contributions",
  "cat_interactions",
  "daily_activity",
  "user_achievements",
  "unlocked_cosmetics",
] as const;
type Table = (typeof tables)[number];
type RecordRow = { id: string } & Record<string, string | number | null>;
function rows(w: Wallet, key: Table): RecordRow[] {
  if (key === "settings")
    return [{ id: "prefs", json: JSON.stringify(w.settings) }];
  if (key === "cat_profile") return [w.cat_profile];
  return w[key];
}
export function repository(db: Database, awards: string[] = []) {
  function persist(w: Wallet, old?: Wallet) {
    // Only schema-derived keys enter SQL. All values are bound separately.
    for (const table of [...tables].reverse()) {
      if (!old) {
        db.execSync("DELETE FROM " + table);
        continue;
      }
      if (old[table] === w[table]) continue;
      const ids = new Set(rows(w, table).map((x) => x.id));
      for (const row of rows(old, table))
        if (!ids.has(row.id))
          db.runSync("DELETE FROM " + table + " WHERE id=?", row.id);
    }
    for (const table of tables) {
      if (old?.[table] === w[table]) continue;
      const previous = new Map(
        old ? rows(old, table).map((x) => [x.id, x]) : [],
      );
      for (const row of rows(w, table)) {
        if (previous.get(row.id) === row) continue;
        const keys = Object.keys(row);
        db.runSync(
          "INSERT INTO " +
            table +
            " (" +
            keys.join(",") +
            ") VALUES (" +
            keys.map(() => "?").join(",") +
            ") ON CONFLICT(id) DO UPDATE SET " +
            keys.map((k) => k + "=excluded." + k).join(","),
          ...Object.values(row),
        );
      }
    }
  }
  function load() {
    migrate(db, () => persist(initial()));
    db.withTransactionSync(() => {
      for (const id of awards)
        db.runSync("INSERT OR IGNORE INTO achievements(id) VALUES (?)", id);
    });
    const result: Record<string, unknown> = {};
    for (const t of tables) {
      // Expo's web worker caps synchronous responses at 1 MiB.
      const list: RecordRow[] = [];
      const pageSize = 256;
      while (true) {
        const page = db.getAllSync<RecordRow>(
          "SELECT * FROM " +
            t +
            " ORDER BY rowid LIMIT " +
            pageSize +
            " OFFSET " +
            list.length,
        );
        list.push(...page);
        if (page.length < pageSize) break;
      }
      result[t] =
        t === "settings"
          ? JSON.parse(String(list[0].json))
          : t === "cat_profile"
            ? list[0]
            : list;
    }
    return validate(schema.parse(result));
  }
  function save(next: Wallet, old?: Wallet) {
    // Mutations use immutable snapshots. Only re-parse tables whose identity changed.
    const w = old ? { ...old } : validate(schema.parse(next));
    if (old) {
      for (const key of tables)
        if (next[key] !== old[key])
          Object.assign(w, { [key]: schema.shape[key].parse(next[key]) });
      if (
        (
          [
            "transactions",
            "categories",
            "budgets",
            "savings_goals",
            "savings_contributions",
          ] as const
        ).some((k) => old[k] !== next[k])
      )
        validate(w);
    }
    // Keep unchanged rows by identity for incremental writes.
    if (old)
      for (const key of tables) {
        if (next[key] === old[key]) Object.assign(w, { [key]: old[key] });
        else if (Array.isArray(next[key])) {
          const prior = new Set(rows(old, key));
          const input = rows(next, key);
          Object.assign(w, {
            [key]: rows(w, key).map((r, i) =>
              prior.has(input[i]) ? input[i] : r,
            ),
          });
        }
      }
    db.withTransactionSync(() => persist(w, old));
    return w;
  }
  return { load, save };
}
