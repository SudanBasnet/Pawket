import { badges, reward } from "@/features/achievements";
import { count } from "@/features/cat/engine";
import { configure, play } from "@/services/audio/SoundManager";
import { openDatabaseAsync } from "expo-sqlite";
import { Alert } from "@/services/alerts";
import { create } from "zustand";
import { repository } from "@/database/repositories/wallet";
import { initial, type Preferences, type Wallet } from "@/database/schema";
import { appearance } from "@/theme";
import { day } from "@/features/finance";
export const demo = __DEV__ && process.env.EXPO_PUBLIC_PAWKET_DEMO === "1";
export const uid = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 11);
export const useWallet = create<{
  data: Wallet;
  loaded: boolean;
  failed: boolean;
  message: string;
  event?: string;
  award?: string;
}>(() => ({ data: initial(), loaded: false, failed: false, message: "" }));
let repo: ReturnType<typeof repository>;
function publish(w: Wallet) {
  configure(w.settings);
  appearance.setState({
    theme: w.settings.theme,
    reduced: w.settings.reduced || w.settings.mode === "Professional",
  });
  useWallet.setState({ data: w, loaded: true, failed: false });
}
let opening = false;
export async function boot() {
  if (opening) return;
  opening = true;
  try {
    repo = repository(
      await openDatabaseAsync(demo ? "pawket-demo.db" : "pawket.db"),
      badges.map((b) => b.id),
    );
    const data = repo.load();
    if (__DEV__ && demo && !data.settings.ready) {
      // Keep the development fixture out of release builds.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const fixture = require("@/database/demo");
      const { sampleWallet }: typeof import("@/database/demo") = fixture;
      publish(repo.save(sampleWallet()));
    } else publish(data);
  } catch {
    useWallet.setState({ failed: true });
  } finally {
    opening = false;
  }
}
export function write(
  change: (w: Wallet) => Wallet,
  track = false,
  replace = false,
) {
  try {
    const old = useWallet.getState().data;
    let next = change(old);
    if (track && !next.daily_activity.some((x) => x.id === day()))
      next = {
        ...next,
        daily_activity: [...next.daily_activity, { id: day() }],
      };
    const result =
      replace || !next.settings.ready
        ? { wallet: next, unlocked: [] }
        : reward(next);
    publish(repo.save(result.wallet, replace ? undefined : old));
    if (replace) useWallet.setState({ award: "", message: "" });
    if (
      !replace &&
      result.wallet.settings.celebratedMonth !== old.settings.celebratedMonth
    )
      say("Last month came in on budget. High paw!", "goal");
    if (result.unlocked.length)
      useWallet.setState({
        award: result.unlocked.map((b) => b.title).join(" · "),
      });

    return true;
  } catch {
    Alert.alert(
      "Could not save",
      "Check your entries and available device storage. No changes were applied.",
    );
    return false;
  }
}
export const preferences = (patch: Partial<Preferences>) => {
  const saved = write((w) => ({ ...w, settings: { ...w.settings, ...patch } }));
  if (saved) play("settings");
  return saved;
};
export const say = (message: string, event?: string) =>
  useWallet.setState({ message, event });

export function visit() {
  const hour = new Date().getHours();
  if (!useWallet.getState().data.settings.ready) return;
  write((w) =>
    count(w, {
      night: hour >= 22 || hour < 4 ? 1 : 0,
      early: hour >= 4 && hour < 7 ? 1 : 0,
    }),
  );
}
