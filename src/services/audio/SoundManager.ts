import { AppState, Platform } from "react-native";
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
} from "expo-audio";
import * as Haptics from "expo-haptics";
import { gain, groups, type Event } from "@/features/sound/preferences";
import type { Preferences } from "@/database/schema";
import { sounds } from "./assets";
let current: AudioPlayer | undefined,
  prefs: Preferences | undefined,
  ready = false,
  last = 0,
  lastMajor = 0;
function stop() {
  try {
    current?.pause();
    current?.remove();
  } catch {
    /* A released native player can already be gone. */
  }
  current = undefined;
}
export function configure(p: Preferences) {
  prefs = p;
  if (!p.sound || !p.volume) stop();
  else if (current) current.volume = Math.min(current.volume, p.volume / 100);
}
export function play(event: Event) {
  if (!prefs || AppState.currentState !== "active") return;
  const now = Date.now(),
    minor = groups[event] === "buttons";
  if (minor && (now - last < 75 || now - lastMajor < 700)) return;
  last = now;
  if (!minor) lastMajor = now;
  if (Platform.OS !== "web" && prefs.haptics)
    void (
      event === "award" || event === "goal"
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.selectionAsync()
    ).catch(() => {});
  const volume = gain(prefs, event);
  if (!volume || !ready) return;
  stop();
  const surprise =
    prefs.mode === "Chaos" &&
    prefs.memes &&
    event === "Expense" &&
    Math.random() < 0.45;
  try {
    current = createAudioPlayer(sounds[surprise ? "boom" : event]);
    current.volume = volume;
    current.play();
  } catch {
    stop();
  }
}
export function startSound() {
  let mounted = true;
  void setAudioModeAsync({
    playsInSilentMode: false,
    shouldPlayInBackground: false,
    interruptionMode: "mixWithOthers",
  })
    .then(() => {
      if (mounted) {
        ready = true;
        if (Platform.OS !== "web") play("open");
      }
    })
    .catch(() => {});
  const listener = AppState.addEventListener("change", (state) => {
    if (state !== "active") stop();
  });
  return () => {
    mounted = false;
    ready = false;
    listener.remove();
    stop();
  };
}
