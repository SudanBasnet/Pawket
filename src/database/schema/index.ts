import { z } from "zod";
import { currencies, day, MAX } from "@/features/finance";
const id = z.string().regex(/^[a-z0-9-]{1,80}$/),
  name = z.string().trim().min(1).max(40),
  currency = z.enum(currencies),
  kind = z.enum(["Income", "Expense"]),
  amount = z.int().min(1).max(MAX);
const date = z.iso.date().refine((s) => day(new Date(s + "T12:00")) === s);
export const modes = ["Professional", "Fun", "Chaos"] as const;
const prefs = z.strictObject({
  ready: z.boolean(),
  celebratedMonth: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  currency,
  openings: z.partialRecord(currency, z.int().min(-MAX).max(MAX)),
  mode: z.enum(modes),
  theme: z.enum(["system", "light", "dark"]),
  hidden: z.boolean(),
  lock: z.boolean(),
  sound: z.boolean(),
  volume: z.int().min(0).max(100),
  buttons: z.boolean(),
  memes: z.boolean(),
  cat: z.boolean(),
  transactions: z.boolean(),
  awards: z.boolean(),
  haptics: z.boolean(),
  animations: z.boolean(),
  reduced: z.boolean(),
});
export type Preferences = z.infer<typeof prefs>;
const tx = z.strictObject({
  id,
  currency,
  kind,
  amount,
  category: id,
  date: z
    .string()
    .regex(/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/)
    .refine((s) => date.safeParse(s.slice(0, 10)).success),
  note: z.string().max(300),
});
const goal = z.strictObject({
  id,
  currency,
  name,
  amount,
  icon: z.enum(["🏠", "🌴", "🎓", "🚗", "🛟", "🎁"]),
  target: date.nullable(),
  archived: z.union([z.literal(0), z.literal(1)]),
});
const award = z.strictObject({ id, date });
export const schema = z.strictObject({
  settings: prefs,
  cat_profile: z.strictObject({
    id: z.literal("cat"),
    name,
    hat: z.enum(["None", "Crown"]),
    glasses: z.enum(["None", "Specs"]),
    bow: z.enum(["None", "Bow"]),
    coat: z.enum(["Ginger", "Cloud", "Cocoa"]),
    scene: z.enum(["Lilac", "Lagoon", "Sunset"]),
    trick: z.enum(["None", "Spin"]),
  }),
  categories: z.array(z.strictObject({ id, kind, name })),
  transactions: z.array(tx),
  budgets: z.array(
    z.strictObject({
      id,
      currency,
      category: id.nullable(),
      amount,
      threshold: z.int().min(1).max(100),
      since: date,
    }),
  ),
  savings_goals: z.array(goal),
  savings_contributions: z.array(
    z.strictObject({
      id,
      goal: id,
      amount: z
        .int()
        .min(-MAX)
        .max(MAX)
        .refine((n) => n !== 0),
      date,
    }),
  ),
  cat_interactions: z.array(
    z.strictObject({
      id: z.enum([
        "taps",
        "pets",
        "annoyed",
        "legendary",
        "night",
        "early",
        "dance",
      ]),
      count: z.int().nonnegative(),
    }),
  ),
  daily_activity: z.array(z.strictObject({ id: date })),
  user_achievements: z.array(award),
  unlocked_cosmetics: z.array(award),
});
export type Wallet = z.infer<typeof schema>;
export type Entry = z.infer<typeof tx>;
export type Goal = z.infer<typeof goal>;
export function validate(w: Wallet) {
  const cats = new Map(w.categories.map((x) => [x.id, x.kind])),
    sums = new Map(w.savings_goals.map((x) => [x.id, 0]));
  const seen = new Set<string>();
  function check(ok: boolean) {
    if (!ok) throw Error("Inconsistent wallet");
  }
  for (const [key, rows] of Object.entries(w))
    if (Array.isArray(rows))
      for (const row of rows) {
        const k = key + ":" + row.id;
        check(!seen.has(k));
        seen.add(k);
      }
  for (const a of [
    w.categories.map((x) => x.kind + ":" + x.name.toLowerCase()),
    w.budgets.map((x) => x.currency + ":" + x.category),
  ])
    check(new Set(a).size === a.length);
  let sum = MAX;
  for (const x of w.transactions) {
    check(cats.get(x.category) === x.kind);
    sum += x.amount;
  }
  for (const b of w.budgets)
    check(!b.category || cats.get(b.category) === "Expense");
  for (const x of w.savings_contributions) {
    check(sums.has(x.goal));
    sums.set(x.goal, (sums.get(x.goal) ?? 0) + x.amount);
    sum += Math.abs(x.amount);
  }
  check(Number.isSafeInteger(sum) && [...sums.values()].every((x) => x >= 0));
  return w;
}
export function initial(): Wallet {
  const groups = {
    Expense:
      "Food,Groceries,Rent,Transport,Shopping,Entertainment,Utilities,Healthcare,Education,Childcare,Subscriptions,Travel,Other",
    Income: "Salary,Business,Freelancing,Investment,Gift,Other",
  };
  return {
    settings: {
      ready: false,
      currency: "AUD",
      openings: {},
      mode: "Fun",
      theme: "system",
      hidden: false,
      lock: false,
      sound: true,
      volume: 40,
      buttons: true,
      memes: true,
      cat: true,
      transactions: true,
      awards: true,
      haptics: true,
      animations: true,
      reduced: false,
    },
    cat_profile: {
      id: "cat",
      name: "Mochi",
      hat: "None",
      glasses: "None",
      bow: "None",
      coat: "Ginger",
      scene: "Lilac",
      trick: "None",
    },
    categories: (["Expense", "Income"] as const).flatMap((kind) =>
      groups[kind]
        .split(",")
        .map((name) => ({ id: (kind + "-" + name).toLowerCase(), kind, name })),
    ),
    transactions: [],
    budgets: [],
    savings_goals: [],
    savings_contributions: [],
    cat_interactions: [],
    daily_activity: [],
    user_achievements: [],
    unlocked_cosmetics: [],
  };
}
