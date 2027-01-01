import { useEffect } from "react";
import { Pressable, View } from "react-native";
import LottieView from "lottie-react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Txt } from "@/components/common/ui";
import { useWallet } from "@/stores/wallet";
import { appearance, useTheme } from "@/theme";
import { play } from "@/services/audio/SoundManager";
const clear = () => useWallet.setState({ award: "" });
export function Celebration() {
  const award = useWallet((s) => s.award),
    t = useTheme(),
    top = useSafeAreaInsets().top,
    system = useReducedMotion(),
    quiet = appearance((s) => s.reduced);
  useEffect(() => {
    if (!award) return;
    const sound = setTimeout(() => play("award"), 1050),
      hide = setTimeout(clear, 4200);
    return () => {
      clearTimeout(sound);
      clearTimeout(hide);
    };
  }, [award]);
  if (!award) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{ position: "absolute", top: top + 8, left: 18, right: 18 }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss achievement"
        onPress={clear}
      >
        <Card style={{ borderWidth: 2, borderColor: t.primary }}>
          <Txt accessibilityRole="alert" bold>
            🏆 {award}
          </Txt>
        </Card>
      </Pressable>
      {!quiet && !system && (
        <View
          pointerEvents="none"
          style={{ position: "absolute", width: "100%" }}
        >
          <LottieView
            autoPlay
            loop={false}
            source={require("../../../assets/animations/confetti.json")}
            style={{ position: "absolute", width: "100%", height: 160 }}
          />
        </View>
      )}
    </View>
  );
}
