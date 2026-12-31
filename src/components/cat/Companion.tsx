import { play } from "@/services/audio/SoundManager";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useIsFocused } from "expo-router/react-navigation";
import { Card, Row, Txt } from "@/components/common/ui";
import { useWallet, write, say } from "@/stores/wallet";
import { useTheme } from "@/theme";
import {
  choose,
  count,
  tapWindow,
  temperament,
  speeches,
  type Action,
  type Mood,
} from "@/features/cat/engine";
import { Mascot } from "./Mascot";
export function Companion({ hour }: { hour: number }) {
  const focused = useIsFocused();
  return focused ? <Active hour={hour} /> : null;
}
function Active({ hour }: { hour: number }) {
  const w = useWallet((s) => s.data),
    msg = useWallet((s) => s.message),
    t = useTheme(),
    cat = w.cat_profile;
  const [reaction, set] = useState<{ action: Action; cycle: number }>({
      action: "idle",
      cycle: 0,
    }),
    window = useRef<number[]>([]),
    until = useRef(0);
  const event = useWallet((s) => s.event);
  const { cycle } = reaction;
  const action: Action = msg
    ? event === "Income"
      ? "jump"
      : event === "over"
        ? "drama"
        : event === "goal"
          ? "legendary"
          : "meow"
    : reaction.action;
  const mood: Mood =
    action === "annoy"
      ? "Annoyed"
      : action === "sleep"
        ? "Sleepy"
        : action === "legendary"
          ? "Celebrating"
          : action === "play"
            ? "Playful"
            : action === "jump"
              ? "Excited"
              : action === "ignore"
                ? "Confused"
                : temperament(w, hour);
  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => say(""), 4200);
    return () => clearTimeout(timer);
  }, [msg]);
  useEffect(() => {
    const timer = setTimeout(
      () =>
        set({
          action:
            action === "idle"
              ? (["stretch", "yawn", "sleep"] as const)[
                  Math.floor(Math.random() * 3)
                ]
              : "idle",
          cycle: cycle + 1,
        }),
      action === "idle"
        ? 9000 + Math.random() * 13000
        : action === "away"
          ? 3250
          : 1550,
    );
    return () => clearTimeout(timer);
  }, [action, cycle]);
  const interact = useCallback(
    (n: number, special?: Action) => {
      const now = Date.now();
      if (action === "away") return;
      const { recent, action: forced } = tapWindow(window.current, now, n);
      window.current = recent;
      let next = special ?? forced ?? choose(mood);
      if (next === "play" && cat.trick === "Spin") next = "spin";
      const blocked = now < until.current && (!forced || forced === action);
      write((old) =>
        count(old, {
          taps: n,
          pets: special ? 1 : 0,
          annoyed: !blocked && next === "annoy" ? 1 : 0,
          legendary: !blocked && next === "legendary" ? 1 : 0,
          dance: !blocked && next === "dance" ? 1 : 0,
        }),
      );
      if (blocked) return;
      play(
        next === "pet" || next === "purr"
          ? "purr"
          : next === "sleep"
            ? "sleep"
            : next === "legendary"
              ? "legendary"
              : next === "away" || next === "annoy"
                ? "annoy"
                : next === "dance"
                  ? "dance"
                  : next === "meow" || next === "ignore"
                    ? "meow"
                    : "jump",
      );
      until.current = now + 450;
      say("");
      set({ action: next, cycle: cycle + 1 });
    },
    [action, cat.trick, cycle, mood],
  );
  const gesture = useCatGestures(interact);
  const text =
    msg ||
    (action !== "idle"
      ? speeches[action]
      : mood === "Concerned"
        ? "Budget check? I’ll bring the tea."
        : mood === "Sleepy"
          ? "Night shift. Nap pending."
          : mood === "Happy"
            ? "Look at those savings grow!"
            : mood === "Playful"
              ? "Look who’s back! High paw?"
              : speeches.idle);
  return (
    <Card
      style={{
        backgroundColor:
          cat.scene === "Lilac"
            ? t.tint
            : cat.scene === "Lagoon"
              ? t.mint
              : t.rose,
        padding: 10,
        overflow: "hidden",
      }}
    >
      <Row>
        <GestureDetector gesture={gesture}>
          <View
            accessible
            accessibilityRole="button"
            accessibilityLabel={"Play with " + cat.name}
            accessibilityHint="Tap, double tap, hold or stroke across"
            onAccessibilityTap={() => interact(1)}
          >
            {(action === "money" ||
              action === "legendary" ||
              (w.settings.mode === "Chaos" && action !== "idle")) && (
              <Txt
                style={{ position: "absolute", top: -2, right: 0 }}
                size={22}
              >
                {action === "money"
                  ? "💸"
                  : action === "legendary"
                    ? "🏆"
                    : "✨"}
              </Txt>
            )}
            <Mascot action={action} mood={mood} cycle={cycle} size={132} />
          </View>
        </GestureDetector>
        <View style={{ flex: 1, gap: 7 }}>
          <Txt bold color={t.primary} size={14}>
            {cat.name} · {mood}
          </Txt>
          <View
            style={{
              backgroundColor: t.card,
              padding: 12,
              borderRadius: 17,
              borderBottomLeftRadius: 3,
            }}
          >
            <Txt accessibilityLiveRegion="polite" size={15}>
              {text}
            </Txt>
          </View>
        </View>
      </Row>
    </Card>
  );
}

function useCatGestures(interact: (n: number, special?: Action) => void) {
  return Gesture.Race(
    Gesture.LongPress()
      .minDuration(480)
      .runOnJS(true)
      .onStart(() => interact(0, "purr")),
    Gesture.Pan()
      .activeOffsetX([-16, 16])
      .failOffsetY([-16, 16])
      .runOnJS(true)
      .onEnd((_, ok) => {
        if (ok) interact(0, "pet");
      }),
    Gesture.Exclusive(
      Gesture.Tap()
        .numberOfTaps(2)
        .maxDelay(240)
        .runOnJS(true)
        .onEnd((_, ok) => {
          if (ok) interact(2);
        }),
      Gesture.Tap()
        .runOnJS(true)
        .onEnd((_, ok) => {
          if (ok) interact(1);
        }),
    ),
  );
}
