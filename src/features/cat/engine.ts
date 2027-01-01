import { ledger, streak } from "@/features/finance";
import type { Wallet } from "@/database/schema";
export const distribution = [
  ["jump", 25],
  ["meow", 40],
  ["ignore", 55],
  ["roll", 65],
  ["run", 75],
  ["annoy", 85],
  ["sleep", 92],
  ["dance", 97],
  ["money", 99],
  ["legendary", 100],
] as const;
export type Mood =
  | "Happy"
  | "Excited"
  | "Normal"
  | "Sleepy"
  | "Confused"
  | "Annoyed"
  | "Concerned"
  | "Celebrating"
  | "Playful";
export type Action =
  | (typeof distribution)[number][0]
  | "pet"
  | "purr"
  | "away"
  | "stretch"
  | "yawn"
  | "spin"
  | "idle"
  | "play"
  | "drama";
export function choose(
  mood: Mood = "Normal",
  roll = Math.floor(Math.random() * 100) + 1,
): Action {
  if (!Number.isInteger(roll) || roll < 1 || roll > 100)
    throw Error("Outside dice range");
  if (mood === "Sleepy" && roll < 16) return "sleep";
  if (
    ["Playful", "Happy", "Excited", "Celebrating"].includes(mood) &&
    roll >= 41 &&
    roll < 51
  )
    return "dance";
  if ((mood === "Concerned" || mood === "Confused") && roll < 9)
    return "ignore";
  if (mood === "Annoyed" && roll < 20) return "annoy";
  return distribution.find(([, max]) => roll <= max)![0];
}
export function temperament(w: Wallet, hour: number): Mood {
  const { budgets, goals } = ledger(w);
  if (budgets.some((b) => b.percent >= b.threshold)) return "Concerned";
  if (hour >= 22 || hour < 6) return "Sleepy";
  if (goals.some((g) => !g.archived && g.percent >= 50)) return "Happy";
  return streak(w.daily_activity.map((x) => x.id)) >= 3 ? "Playful" : "Normal";
}
export function tapWindow(times: number[], now: number, n: number) {
  const recent = [
    ...times.filter((t) => now - t < 2200),
    ...Array<number>(n).fill(now),
  ];
  return {
    recent,
    action:
      recent.length >= 9
        ? "away"
        : recent.length >= 5
          ? "annoy"
          : n === 2
            ? "play"
            : null,
  } as const;
}
export const speeches: Record<Action, string> = {
  idle: "Ready for a little head scratch?",
  jump: "Boing! High interest!",
  meow: "Mrrp? Is that a coin?",
  ignore: "Currently out of office.",
  roll: "Rolling in receipts.",
  run: "Zoomies are free!",
  annoy: "My buttons have buttons.",
  sleep: "Zzz… compound naps…",
  dance: "The payday shuffle!",
  money: "Imaginary money for everyone!",
  legendary: "THE GOLDEN PAW!",
  pet: "Best human. Five stars.",
  purr: "Prrrrrrr…",
  away: "On a tiny lunch break.",
  stretch: "Long cat, long-term goals.",
  yawn: "One more nap…",
  spin: "Look what I learned!",
  play: "Double trouble!",
  drama: "My whiskers!",
};
export function count(
  w: Wallet,
  changes: Partial<Record<Wallet["cat_interactions"][number]["id"], number>>,
): Wallet {
  const counts = new Map(w.cat_interactions.map((x) => [x.id, x.count]));
  for (const [key, value] of Object.entries(changes)) {
    const id = key as Wallet["cat_interactions"][number]["id"];
    if (value) counts.set(id, (counts.get(id) ?? 0) + value);
  }
  return {
    ...w,
    cat_interactions: Array.from(counts, ([id, count]) => ({ id, count })),
  };
}
