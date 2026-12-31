import type { Wallet } from "@/database/schema";
import {
  currencies,
  day,
  ledger,
  monthAt,
  streak,
  units,
} from "@/features/finance";
const definitions = [
  ["first", "First Transaction", "Record an entry", "Bow"],
  ["income", "First Income", "Log income", "Cloud"],
  ["expense", "First Expense", "Log an expense"],
  ["goal", "First Savings Goal", "Create a savings goal", "Lagoon"],
  ["100", "Saved 100", "Set aside 100 in a single currency", "Specs"],
  ["500", "Saved 500", "Set aside 500 in a single currency", "Sunset"],
  ["1000", "Saved 1,000", "Set aside 1,000 in a single currency", "Crown"],
  ["week", "Seven-Day Tracking Streak", "Track for a week", "Cocoa"],
  ["month", "Thirty-Day Tracking Streak", "Track for thirty days"],
  [
    "budget",
    "Budget Master",
    "Finish a tracked month within your overall limit",
  ],
  ["pets", "Cat Whisperer", "Pet your cat ten times", "Spin"],
  ["taps", "Tapped the Cat 100 Times", "Tap 100 times"],
  [
    "annoyed",
    "Annoyed the Cat 50 Times",
    "A very patient cat",
    undefined,
    true,
  ],
  [
    "legendary",
    "Witnessed the Legendary Animation",
    "Find the golden paw",
    undefined,
    true,
  ],
  ["night", "Night Owl", "Visit after 10 pm or before 4 am"],
  ["early", "Early Bird", "Visit between 4 and 7 am"],
  ["dance", "Disco Cat", "Catch a dance", undefined, true],
  ["complete", "Dream Catcher", "Finish a savings goal"],
] as const;
export const badges = definitions.map(([id, title, hint, reward, hidden]) => ({
  id,
  title,
  hint,
  reward,
  hidden,
  xp: hidden ? 100 : 50,
}));
export function rank(w: Wallet) {
  const earned = new Set(w.user_achievements.map((a) => a.id));
  const xp = badges.reduce((n, x) => n + (earned.has(x.id) ? x.xp : 0), 0);
  return { earned, xp, level: 1 + Math.floor(xp / 200) };
}
export function reward(w: Wallet, today = day()) {
  const { earned } = rank(w),
    eligible = new Set<string>();
  if (w.transactions.length) eligible.add("first");
  for (const x of w.transactions) {
    eligible.add(x.kind.toLowerCase());
    if (eligible.has("income") && eligible.has("expense")) break;
  }
  if (w.savings_goals.length) eligible.add("goal");
  const days = streak(
    w.daily_activity.map((x) => x.id),
    today,
  );
  if (days >= 7) eligible.add("week");
  if (days >= 30) eligible.add("month");
  const last = monthAt(today, -1);
  for (const currency of currencies) {
    if (
      !w.budgets.some((b) => b.currency === currency) &&
      !w.savings_goals.some((g) => g.currency === currency)
    )
      continue;
    const { goals, budget, entries } = ledger(
      { ...w, settings: { ...w.settings, currency } },
      last + "-01",
    );
    const saved = goals.reduce((n, g) => n + g.saved, 0);
    for (const threshold of [100, 500, 1000])
      if (saved >= units(currency) * threshold) eligible.add(String(threshold));
    if (goals.some((g) => g.percent >= 100)) eligible.add("complete");
    if (
      budget &&
      budget.since.slice(0, 7) <= last &&
      budget.left >= 0 &&
      entries.some((x) => x.date.startsWith(last))
    )
      eligible.add("budget");
  }
  for (const { id, count } of w.cat_interactions)
    if (
      count >=
      {
        taps: 100,
        annoyed: 50,
        pets: 10,
        early: 1,
        night: 1,
        dance: 1,
        legendary: 1,
      }[id]
    )
      eligible.add(id);
  if (eligible.has("budget") && w.settings.celebratedMonth !== last)
    w = { ...w, settings: { ...w.settings, celebratedMonth: last } };
  const unlocked = badges.filter(
    (x) => eligible.has(x.id) && !earned.has(x.id),
  );
  if (!unlocked.length) return { wallet: w, unlocked };
  const cosmetics = unlocked.flatMap((x) =>
    x.reward ? [{ id: x.reward.toLowerCase(), date: today }] : [],
  );
  return {
    wallet: {
      ...w,
      user_achievements: [
        ...w.user_achievements,
        ...unlocked.map((x) => ({ id: x.id, date: today })),
      ],
      unlocked_cosmetics: [...w.unlocked_cosmetics, ...cosmetics],
    },
    unlocked,
  };
}
