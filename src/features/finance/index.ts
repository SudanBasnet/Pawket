import type { Wallet, Entry, Goal } from "@/database/schema";
export const currencies = [
  "AUD",
  "USD",
  "NZD",
  "CAD",
  "GBP",
  "EUR",
  "INR",
  "SGD",
  "PHP",
  "JPY",
] as const;
export type Currency = (typeof currencies)[number];
export const MAX = 999_999_999_999;
export const units = (c: Currency) => (c === "JPY" ? 1 : 100);
export function parseMoney(raw: string, c: Currency, signed = false) {
  const s = raw.trim();
  if (
    !/^-?\d{1,12}(\.\d{1,2})?$/.test(s) ||
    (!signed && s.startsWith("-")) ||
    (units(c) === 1 && s.includes("."))
  )
    return null;
  const [whole, fraction = ""] = s.replace("-", "").split(".");
  const amount = Number(whole) * units(c) + Number(fraction.padEnd(2, "0"));
  return amount > MAX ? null : s.startsWith("-") ? -amount : amount;
}
export function decimal(n: number, c: Currency) {
  if (!Number.isSafeInteger(n)) throw Error("Invalid amount");
  const a = BigInt(Math.abs(n)),
    u = BigInt(units(c));
  return (
    (n < 0 ? "-" : "") +
    String(a / u) +
    (u === 1n ? "" : "." + String(a % u).padStart(2, "0"))
  );
}
export function money(n: number, c: Currency) {
  const [whole, frac] = decimal(n, c).replace("-", "").split(".");
  const symbol =
    (
      { GBP: "£", EUR: "€", JPY: "¥", INR: "₹", PHP: "₱" } as Partial<
        Record<Currency, string>
      >
    )[c] ?? "$";
  return (
    (n < 0 ? "−" : "") +
    symbol +
    whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    (frac ? "." + frac : "")
  );
}
const pad = (n: number) => String(n).padStart(2, "0");
export const day = (d = new Date()) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export const localTime = (d = new Date()) =>
  day(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
export function shift(date: string, n: number) {
  const d = new Date(date + "T12:00");
  d.setDate(d.getDate() + n);
  return day(d);
}
export function monthAt(date: string, n = 0) {
  const d = new Date(date.slice(0, 7) + "-01T12:00");
  d.setMonth(d.getMonth() + n);
  return day(d).slice(0, 7);
}
export function ratio(a: number, b: number) {
  return b > 0 ? Number((BigInt(a) * 100n) / BigInt(b)) : 0;
}
export function totals(list: Entry[]) {
  let income = 0,
    expense = 0;
  const byCategory: Record<string, number> = Object.create(null);
  for (const tx of list)
    if (tx.kind === "Income") income += tx.amount;
    else {
      expense += tx.amount;
      byCategory[tx.category] = (byCategory[tx.category] ?? 0) + tx.amount;
    }
  return {
    income,
    expense,
    net: income - expense,
    rate: ratio(income - expense, income),
    byCategory,
  };
}
export function streak(days: string[], today = day()) {
  const active = new Set(days);
  let n = 0,
    d = active.has(today) ? today : shift(today, -1);
  while (active.has(d)) {
    n++;
    d = shift(d, -1);
  }
  return n;
}
export function ledger(w: Wallet, date = day()) {
  const c = w.settings.currency,
    format = (v: number) => money(v, c);
  const entries = w.transactions
    .filter((x) => x.currency === c)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const month = totals(
    entries.filter((x) => x.date.startsWith(date.slice(0, 7))),
  );
  const budgets = w.budgets
    .filter((x) => x.currency === c)
    .map((b) => {
      const spent = b.category
        ? (month.byCategory[b.category] ?? 0)
        : month.expense;
      return {
        ...b,
        spent,
        left: b.amount - spent,
        percent: ratio(spent, b.amount),
      };
    });
  const goals = w.savings_goals
    .filter((g) => g.currency === c)
    .map((g) => goalProgress(g, w));
  const opening = w.settings.openings[c] ?? 0;
  return {
    entries,
    month,
    budgets,
    budget: budgets.find((x) => !x.category),
    goals,
    opening,
    balance: opening + totals(entries).net,
    format,
    c,
  };
}
export function goalProgress(g: Goal, w: Wallet) {
  const saved = w.savings_contributions.reduce(
    (n, x) => (x.goal === g.id ? n + x.amount : n),
    0,
  );
  return { ...g, saved, percent: ratio(saved, g.amount) };
}
