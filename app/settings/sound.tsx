import { Platform } from "react-native";
import { useState } from "react";
import Slider from "@react-native-community/slider";
import {
  Card,
  Choices,
  Hint,
  Screen,
  Toggle,
  Txt,
} from "@/components/common/ui";
import { modes } from "@/database/schema";
import { preferences, useWallet } from "@/stores/wallet";
import { useTheme } from "@/theme";
const options = {
  buttons: "Buttons & keys",
  memes: "Meme reactions",
  cat: "Cat sounds",
  transactions: "Transactions",
  awards: "Achievements",
  haptics: "Haptic feedback",
  animations: "Animate cat",
  reduced: "Reduce motion",
};
export default function Sound() {
  const t = useTheme(),
    p = useWallet((s) => s.data.settings),
    [volume, set] = useState(p.volume);
  return (
    <Screen title="Sound & play" back>
      <Card>
        <Choices
          items={modes}
          value={p.mode}
          change={(mode) => preferences({ mode })}
        />
        <Hint>
          {p.mode === "Professional"
            ? "Minimal motion and subtle cues. Cat and meme sounds are off."
            : p.mode === "Chaos"
              ? "Extra bounce, surprise reactions and more comedy."
              : "Balanced sounds and playful reactions."}
        </Hint>
      </Card>
      <Card>
        <Toggle
          label="Master sound"
          value={p.sound}
          change={(sound) => preferences({ sound })}
        />
        <Txt bold>Volume · {volume}%</Txt>
        <Slider
          accessibilityLabel="Master volume"
          minimumValue={0}
          maximumValue={100}
          step={1}
          minimumTrackTintColor={t.primary}
          value={volume}
          onValueChange={set}
          onSlidingComplete={(volume) => preferences({ volume })}
        />
      </Card>
      <Card>
        {(Object.keys(options) as (keyof typeof options)[])
          .filter((key) => key !== "haptics" || Platform.OS !== "web")
          .map((key) => (
            <Toggle
              key={key}
              label={options[key]}
              value={p[key]}
              change={(v) => preferences({ [key]: v })}
            />
          ))}
      </Card>
    </Screen>
  );
}
