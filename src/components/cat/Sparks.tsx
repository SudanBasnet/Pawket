import { useEffect } from "react";
import Animated, {
  cancelAnimation,
  useSharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { appearance } from "@/theme";
import { useWallet } from "@/stores/wallet";
import type { Action } from "@/features/cat/engine";
function Spark({ index, glyph }: { index: number; glyph: string }) {
  const time = useSharedValue(0);
  useEffect(() => {
    time.value = withTiming(1, { duration: 1350, easing: Easing.linear });
    return () => cancelAnimation(time);
  }, [time]);
  const style = useAnimatedStyle(() => {
    const p = time.value;
    return {
      opacity: 1 - p ** 4,
      transform: [
        { translateX: (index - 2) * 42 * p },
        {
          translateY: 65 * p - ((index % 2) * 30 + 68) * Math.sin(Math.PI * p),
        },
        { rotate: (index - 2) * p * 125 + "deg" },
        { scale: 0.6 + p },
      ],
    };
  });
  return (
    <Animated.Text
      style={[{ position: "absolute", top: 55, left: 52, fontSize: 22 }, style]}
    >
      {glyph}
    </Animated.Text>
  );
}
export function Sparks({ action }: { action: Action }) {
  const system = useReducedMotion(),
    quiet = appearance((s) => s.reduced),
    prefs = useWallet((s) => s.data.settings);
  if (
    quiet ||
    system ||
    !prefs.animations ||
    action === "idle" ||
    action === "away"
  )
    return null;
  if (action !== "legendary" && action !== "money" && prefs.mode !== "Chaos")
    return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((index) => (
        <Spark
          key={index}
          index={index}
          glyph={
            action === "money" ? "💸" : action === "legendary" ? "⭐" : "✨"
          }
        />
      ))}
    </>
  );
}
