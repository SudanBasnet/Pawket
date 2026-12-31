import { z } from "zod";
import { initial, schema, validate, type Wallet } from "@/database/schema";
import { badges } from "@/features/achievements";
import { decimal } from "@/features/finance";
const envelope = z.strictObject({
  app: z.literal("Pawket"),
  version: z.literal(1),
  created: z.iso.datetime(),
  wallet: schema,
});
export type Backup = z.infer<typeof envelope>;
export function encode(w: Wallet) {
  return JSON.stringify({
    app: "Pawket",
    version: 1,
    created: new Date().toISOString(),
    wallet: w,
  });
}
export function decode(raw: string): Backup {
  const result = envelope.parse(JSON.parse(raw));
  const w = validate(result.wallet);
  const known = new Set<string>(badges.map((x) => x.id));
  const unlocked = new Set(w.user_achievements.map((x) => x.id));
  const rewards = new Set(
    badges
      .filter((b) => unlocked.has(b.id) && b.reward)
      .map((b) => b.reward!.toLowerCase()),
  );
  const base = initial().categories;
  if (
    !w.settings.ready ||
    !base.every((b) =>
      w.categories.some((c) => c.id === b.id && c.kind === b.kind),
    ) ||
    w.user_achievements.some((a) => !known.has(a.id)) ||
    w.unlocked_cosmetics.length !== rewards.size ||
    w.unlocked_cosmetics.some((c) => !rewards.has(c.id))
  )
    throw Error("Incompatible wallet");
  return result;
}
function field(value: string) {
  const safe = /^[\s\u0000-\u001f]*[=+@\-]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}
export function csv(w: Wallet) {
  const cats = new Map(w.categories.map((c) => [c.id, c.name]));
  return [
    "Local time,Type,Currency,Amount,Category,Note",
    ...w.transactions.map((x) =>
      [
        x.date,
        x.kind,
        x.currency,
        decimal(x.amount, x.currency),
        cats.get(x.category)!,
        x.note,
      ]
        .map(field)
        .join(","),
    ),
  ].join("\r\n");
}
