import { useState } from "react";
import { Image, Platform, useWindowDimensions, View } from "react-native";
import {
  Button,
  Card,
  Choices,
  Field,
  Hint,
  Screen,
  Txt,
} from "@/components/common/ui";
import { currencies, parseMoney, day, type Currency } from "@/features/finance";
import { modes } from "@/database/schema";
import { uid, write } from "@/stores/wallet";
import { useTheme } from "@/theme";
export default function Intro() {
  const t = useTheme(),
    [name, setName] = useState("Mochi"),
    [c, setC] = useState<Currency>("AUD"),
    [mode, setMode] = useState<(typeof modes)[number]>("Fun"),
    [opening, setOpening] = useState(""),
    [budget, setBudget] = useState(""),
    [error, setError] = useState("");
  const { width, height } = useWindowDimensions();
  const wide = Platform.OS === "web" && width >= 930 && height >= 720;
  function start() {
    const initial = parseMoney(opening || "0", c, true),
      limit = parseMoney(budget || "0", c);
    if (initial === null || limit === null || (!limit && budget))
      return setError(
        "Enter a valid opening balance and a positive budget, or leave them blank." +
          (c === "JPY"
            ? " Use whole yen."
            : " Use at most two decimal places."),
      );
    write((w) => ({
      ...w,
      cat_profile: { ...w.cat_profile, name: name.trim() || "Mochi" },
      settings: {
        ...w.settings,
        mode,
        currency: c,
        openings: { [c]: initial },
        ready: true,
      },
      budgets: limit
        ? [
            {
              id: uid(),
              currency: c,
              category: null,
              amount: limit,
              threshold: 80,
              since: day(),
            },
          ]
        : [],
    }));
  }
  return (
    <Screen>
      {!wide && (
        <Card style={{ alignItems: "center", backgroundColor: t.tint, gap: 2 }}>
          <Image
            source={require("../../assets/icons/foreground.png")}
            style={{ width: 142, height: 142 }}
          />
          <Txt size={36} color={t.primary}>
            Pawket
          </Txt>
          <Txt bold>Your wallet has feelings.</Txt>
        </Card>
      )}
      <Card>
        <Txt size={wide ? 26 : 20} bold>
          Meet your pocket companion
        </Txt>
        <Hint>
          I’ll cheer on your savings and keep an eye on the snack budget.
        </Hint>
        <Field
          label="Cat name"
          value={name}
          onChangeText={setName}
          maxLength={32}
        />
        <Txt bold>Currency</Txt>
        <Choices items={currencies} value={c} change={setC} />
        <View style={{ flexDirection: wide ? "row" : "column", gap: 12 }}>
          <View style={{ flex: wide ? 1 : undefined }}>
            <Field
              label="Opening balance · optional"
              placeholder="0"
              keyboardType="numbers-and-punctuation"
              value={opening}
              onChangeText={setOpening}
            />
          </View>
          <View style={{ flex: wide ? 1 : undefined }}>
            <Field
              label="Monthly budget · optional"
              placeholder="No limit"
              keyboardType="decimal-pad"
              value={budget}
              onChangeText={setBudget}
            />
          </View>
        </View>
        <Txt bold>Pick a personality</Txt>
        <Choices items={modes} value={mode} change={setMode} />
        <Hint>
          {
            {
              Fun: "Gentle sounds and playful reactions.",
              Chaos: "Big reactions and extra silliness.",
              Professional: "Quiet feedback and minimal movement.",
            }[mode]
          }
        </Hint>
      </Card>
      <Hint>
        {Platform.OS === "web"
          ? "Your wallet stays in this browser. Download a backup before clearing site data or switching browsers."
          : "Your financial data stays on this device. Export a backup before uninstalling or changing phones."}
      </Hint>
      {!!error && (
        <Txt accessibilityRole="alert" color={t.red}>
          {error}
        </Txt>
      )}
      <Button label="Open my wallet" onPress={start} />
    </Screen>
  );
}
