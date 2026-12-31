import type { Preferences } from "@/database/schema";
export const groups = {
  open: "buttons",
  button: "buttons",
  navigate: "buttons",
  key: "buttons",
  Income: "transactions",
  Expense: "transactions",
  food: "transactions",
  save: "transactions",
  edited: "transactions",
  deleted: "transactions",
  cancel: "buttons",
  invalid: "memes",
  missing: "memes",
  warning: "memes",
  over: "memes",
  goal: "awards",
  award: "awards",
  jump: "cat",
  meow: "cat",
  purr: "cat",
  annoy: "cat",
  sleep: "cat",
  dance: "cat",
  legendary: "cat",
  settings: "buttons",
  boom: "memes",
} as const;
export type Event = keyof typeof groups;
export function gain(p: Preferences, event: Event) {
  const group = groups[event];
  if (
    !p.sound ||
    !p[group] ||
    (p.mode === "Professional" && (group === "memes" || group === "cat"))
  )
    return 0;
  return (
    (p.volume / 100) *
    (p.mode === "Professional" ? 0.22 : group === "buttons" ? 0.32 : 0.65)
  );
}
