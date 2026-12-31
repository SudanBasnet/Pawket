import { configure, play } from "@/services/audio/SoundManager";
import { openDatabaseSync } from "expo-sqlite";
import { Alert } from "react-native";
import { create } from "zustand";
import { repository } from "@/database/repositories/wallet";
import { initial, type Preferences, type Wallet } from "@/database/schema";
import { appearance } from "@/theme";
import { day } from "@/features/finance";
export const uid = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 11);
export const useWallet = create<{
  data: Wallet;
  loaded: boolean;
  failed: boolean;
  message: string;
  event?: string;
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
export function boot() {
  try {
    repo = repository(openDatabaseSync("pawket.db"));
    publish(repo.load());
  } catch {
    useWallet.setState({ failed: true });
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
    publish(repo.save(next, replace ? undefined : old));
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
