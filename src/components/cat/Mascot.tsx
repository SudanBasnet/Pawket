import { useEffect } from "react";
import Svg, { Path, Ellipse, Circle, G } from "react-native-svg";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  useReducedMotion,
} from "react-native-reanimated";
import type { Action, Mood } from "@/features/cat/engine";
import { useWallet } from "@/stores/wallet";
import { appearance } from "@/theme";
const ink = "#372545";
export function Mascot({
  action = "idle",
  mood = "Normal",
  size = 146,
  cycle = 0,
}: {
  action?: Action;
  mood?: Mood;
  size?: number;
  cycle?: number;
}) {
  const cat = useWallet((s) => s.data.cat_profile),
    prefs = useWallet((s) => s.data.settings),
    system = useReducedMotion(),
    reduced = appearance((s) => s.reduced);
  const enabled = prefs.animations && !system && !reduced;
  const phase = useSharedValue(0),
    progress = useSharedValue(0),
    scale = prefs.mode === "Chaos" ? 1.4 : 1;
  useEffect(() => {
    phase.value = enabled
      ? withRepeat(withTiming(1, { duration: 4500, easing: Easing.linear }), -1)
      : 0;
    return () => cancelAnimation(phase);
  }, [enabled, phase]);
  useEffect(() => {
    progress.value = 0;
    if (enabled && action !== "idle")
      progress.value = withTiming(1, {
        duration: action === "away" ? 3200 : 1350,
        easing: Easing.inOut(Easing.quad),
      });
    return () => cancelAnimation(progress);
  }, [action, cycle, enabled, progress]);
  const body = useAnimatedStyle(() => {
    const p = progress.value,
      s = Math.sin(Math.PI * p),
      wiggle = Math.sin(p * 6 * Math.PI) * s,
      breathe = Math.sin(phase.value * 2 * Math.PI);
    let x = 0,
      y = 0,
      r = 0,
      z = 0;
    switch (action) {
      case "jump":
        y = -28 * s;
        z = 0.08 * s;
        break;
      case "meow":
        z = 0.18 * s;
        r = 8 * s;
        break;
      case "ignore":
        r = -15 * s;
        x = -12 * s;
        break;
      case "roll":
        r = 360 * p;
        x = 25 * s;
        break;
      case "run":
        x = 105 * Math.sin(p * Math.PI * 2);
        y = -10 * Math.abs(wiggle);
        break;
      case "annoy":
        x = 8 * wiggle;
        r = 4 * wiggle;
        break;
      case "sleep":
        y = 12 * s;
        r = 14 * s;
        break;
      case "dance":
        r = 18 * wiggle;
        y = -12 * Math.abs(wiggle);
        break;
      case "money":
        y = -16 * s;
        r = 10 * wiggle;
        break;
      case "legendary":
        r = 720 * p;
        z = 0.25 * s;
        y = -18 * s;
        break;
      case "purr":
        x = 2 * Math.sin(48 * p);
        z = 0.06 * s;
        break;
      case "pet":
        r = 10 * s;
        z = 0.09 * s;
        break;
      case "away":
        x = -250 * Math.min(1, s * 2);
        y = 5 * wiggle;
        break;
      case "stretch":
        z = 0.13 * s;
        y = -8 * s;
        break;
      case "yawn":
        r = -12 * s;
        break;
      case "spin":
        r = -360 * p;
        break;
      case "play":
        y = -20 * Math.abs(Math.sin(p * 2 * Math.PI));
        x = 14 * wiggle;
        break;
      case "drama":
        r = 20 * wiggle;
        z = 0.24 * s;
    }
    return {
      opacity: action === "away" && enabled ? Math.max(0, 1 - 2 * s) : 1,
      transform: [
        { translateX: x * scale },
        { translateY: y * scale },
        {
          rotate:
            r * (["roll", "legendary", "spin"].includes(action) ? 1 : scale) +
            "deg",
        },
        { scale: 1 + z },
        { scaleY: 1 + 0.025 * breathe },
      ],
    };
  });
  const tail = useAnimatedStyle(() => ({
    transformOrigin: "50% 85%",
    transform: [{ rotate: Math.sin(phase.value * 4 * Math.PI) * 13 + "deg" }],
  }));
  const ear = useAnimatedStyle(() => ({
    transform: [
      {
        rotate:
          Math.max(0, Math.sin(phase.value * 6 * Math.PI) - 0.78) * 50 + "deg",
      },
    ],
  }));
  const eyes = useAnimatedStyle(() => ({
    transform: [
      { translateX: 3 * Math.sin(phase.value * Math.PI * 2) },
      { scaleY: Math.min(1, Math.abs(phase.value - 0.58) * 25) },
    ],
  }));
  const fur = { Ginger: "#FFB96F", Cloud: "#E7DFFA", Cocoa: "#C68D70" }[
    cat.coat
  ];
  const sleepy =
    action === "sleep" ||
    action === "purr" ||
    action === "pet" ||
    (mood === "Sleepy" && action === "idle");
  const angry =
    action === "annoy" || mood === "Concerned" || mood === "Confused";
  const layer = { position: "absolute" as const, width: size, height: size };
  const outline = {
    stroke: ink,
    strokeWidth: 4,
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  return (
    <Animated.View style={[{ width: size, height: size }, body]}>
      <Animated.View style={[layer, tail]}>
        <Svg viewBox="0 0 160 160">
          {[ink, fur].map((stroke, i) => (
            <Path
              key={stroke}
              d="M100 136 Q151 142 143 101 Q140 91 133 96"
              strokeWidth={i ? 13 : 21}
              stroke={stroke}
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[layer, ear]}>
        <Svg viewBox="0 0 160 160">
          <Path
            d="M23 62 Q15 0 35 17 L65 38 M137 62 Q145 0 125 17 L95 38"
            {...outline}
            fill={fur}
          />
          <Path
            d="M30 46 L30 25 L49 40 M130 46 L130 25 L111 40"
            fill="#FB878C"
          />
        </Svg>
      </Animated.View>
      <Svg style={layer} viewBox="0 0 160 160">
        <Ellipse cx="80" cy="120" rx="46" ry="30" fill={fur} {...outline} />
        <Ellipse cx="80" cy="120" rx="25" ry="27" fill="#FFF0D5" />
        <Path
          d="M25 52 C-12 134 172 134 135 52 L110 32 Q80 24 50 32Z"
          fill={fur}
        />
        <Path
          d="M25 52 C-12 134 172 134 135 52 M110 32 Q80 24 50 32"
          fill="none"
          {...outline}
        />
        <Path
          d="M66 33l4 10M80 32v14M94 33l-4 10"
          stroke="#B56445"
          opacity=".6"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <Ellipse cx={80} cy={88} rx={25} ry={16} fill="#FFF0D5" />
        <Path
          d="M36 81h8M116 81h8"
          stroke="#FC8585"
          strokeWidth={8}
          strokeLinecap="round"
        />
        <Path
          d="M26 76L9 73 M26 84L10 88 M134 76L151 73 M134 84L150 88"
          {...outline}
        />
        {["yawn", "meow", "drama", "legendary"].includes(action) ? (
          <Ellipse cx="80" cy="88" rx="7" ry="9" fill="#FF858A" {...outline} />
        ) : (
          <Path d="M69 84Q74 92 80 83 Q86 92 91 84" fill="none" {...outline} />
        )}
        <Path d="M76 78H84L80 82Z" {...outline} />
        {[55, 105].map((cx) => (
          <Ellipse
            key={cx}
            cx={cx}
            cy="140"
            rx="16"
            ry="11"
            fill="#FFF0D5"
            {...outline}
          />
        ))}
        {cat.bow === "Bow" && (
          <Path
            d="M80 118L60 109V129L100 109V129Z"
            fill="#FF7195"
            {...outline}
          />
        )}
        {cat.hat === "Crown" && (
          <Path
            d="M62 32L54 9L71 18L80 4L89 18L106 9L98 32Z"
            fill="#FFD34D"
            {...outline}
          />
        )}
      </Svg>
      <Animated.View style={[layer, eyes]}>
        <Svg viewBox="0 0 160 160">
          {[54, 106].map((cx) => (
            <G key={cx}>
              {sleepy ? (
                <Path d={`M${cx - 9} 65q9 10 18 0`} fill="none" {...outline} />
              ) : (
                <>
                  <Ellipse
                    cx={cx}
                    cy={66}
                    rx={7}
                    ry={angry ? 6 : 10}
                    fill={ink}
                  />
                  <Circle cx={cx - 2} cy={63} r={2.8} fill="white" />
                </>
              )}
              {cat.glasses === "Specs" && (
                <Circle cx={cx} cy={66} r={18} {...outline} fill="none" />
              )}
            </G>
          ))}
          {cat.glasses === "Specs" && <Path d="M72 65H88" {...outline} />}
          {angry && <Path d="M42 51l18 6 M118 51l-18 6" {...outline} />}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
