import { useState } from "react";
import {
  Button,
  Card,
  Choices,
  Field,
  Hint,
  Screen,
  Txt,
} from "@/components/common/ui";
import { Mascot } from "@/components/cat/Mascot";
import { useWallet, write } from "@/stores/wallet";
import { useTheme } from "@/theme";
const styles = {
  coat: ["Ginger", "Cloud", "Cocoa"],
  hat: ["None", "Crown"],
  glasses: ["None", "Specs"],
  bow: ["None", "Bow"],
  scene: ["Lilac", "Lagoon", "Sunset"],
  trick: ["None", "Spin"],
} as const;
export default function Closet() {
  const t = useTheme(),
    w = useWallet((s) => s.data),
    cat = w.cat_profile,
    [name, set] = useState(cat.name);
  return (
    <Screen title="Cat studio" back>
      <Card
        style={{
          alignItems: "center",
          backgroundColor:
            cat.scene === "Lilac"
              ? t.tint
              : cat.scene === "Lagoon"
                ? t.mint
                : t.rose,
        }}
      >
        <Mascot />
        <Txt bold>{cat.name}</Txt>
      </Card>
      <Field label="Cat name" maxLength={32} value={name} onChangeText={set} />
      <Button
        label="Rename"
        disabled={!name.trim() || name.trim() === cat.name}
        onPress={() =>
          write((w) => ({
            ...w,
            cat_profile: { ...w.cat_profile, name: name.trim() },
          }))
        }
      />
      <Hint>
        Earn more looks with badges. A new trick changes the double tap.
      </Hint>
      {(Object.keys(styles) as (keyof typeof styles)[]).map((k) => {
        const items = styles[k].filter(
          (v, i) =>
            !i || w.unlocked_cosmetics.some((x) => x.id === v.toLowerCase()),
        );
        return (
          <Card key={k}>
            <Txt bold>{k.toUpperCase()}</Txt>
            <Choices
              items={items}
              value={cat[k]}
              change={(v) =>
                write((w) => ({
                  ...w,
                  cat_profile: { ...w.cat_profile, [k]: v },
                }))
              }
            />
            {items.length < styles[k].length && (
              <Hint>{styles[k].length - items.length} locked</Hint>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
