export interface Database {
  execSync: (sql: string) => void;
  getAllSync: <T>(sql: string) => T[];
  runSync: (sql: string, ...args: (string | number | null)[]) => unknown;
  withTransactionSync: (fn: () => void) => void;
}
export function migrate(db: Database, seed: () => void) {
  db.execSync("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
  const version = db.getAllSync<{ user_version: number }>(
    "PRAGMA user_version",
  )[0].user_version;
  if (version > 1) throw Error("Newer database");
  if (version === 0)
    db.withTransactionSync(() => {
      db.execSync(`CREATE TABLE settings(id TEXT PRIMARY KEY, json TEXT NOT NULL);
CREATE TABLE cat_profile(id TEXT PRIMARY KEY,name TEXT, hat TEXT, glasses TEXT,bow TEXT,coat TEXT,scene TEXT,trick TEXT);
CREATE TABLE categories(id TEXT PRIMARY KEY,name TEXT NOT NULL,kind TEXT NOT NULL,UNIQUE(kind,name COLLATE NOCASE));
CREATE TABLE transactions(id TEXT PRIMARY KEY,currency TEXT NOT NULL,kind TEXT NOT NULL,amount INTEGER NOT NULL CHECK(amount>0),category TEXT NOT NULL REFERENCES categories(id),date TEXT NOT NULL,note TEXT);
CREATE INDEX tx_date ON transactions(currency,date);
CREATE INDEX tx_cat ON transactions(category);
CREATE TABLE budgets(id TEXT PRIMARY KEY,currency TEXT,category TEXT REFERENCES categories(id),amount INTEGER CHECK(amount>0), threshold INTEGER,since TEXT);
CREATE UNIQUE INDEX limits ON budgets(currency,ifnull(category,''));
CREATE TABLE savings_goals(id TEXT PRIMARY KEY,currency TEXT,name TEXT,amount INTEGER CHECK(amount>0),icon TEXT,target TEXT,archived INTEGER);
CREATE TABLE savings_contributions(id TEXT PRIMARY KEY,goal TEXT REFERENCES savings_goals(id),amount INTEGER CHECK(amount<>0),date TEXT);
CREATE INDEX deposits ON savings_contributions(goal);
CREATE TABLE achievements(id TEXT PRIMARY KEY);
CREATE TABLE user_achievements(id TEXT PRIMARY KEY REFERENCES achievements(id), date TEXT);
CREATE TABLE unlocked_cosmetics(id TEXT PRIMARY KEY,date TEXT);
CREATE TABLE cat_interactions(id TEXT PRIMARY KEY,count INTEGER);
CREATE TABLE daily_activity(id TEXT PRIMARY KEY);
PRAGMA user_version=1;`);
      seed();
    });
}
