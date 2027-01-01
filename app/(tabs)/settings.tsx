import { router } from "expo-router";
import {
  Button,
  Card,
  Choices,
  Hint,
  Screen,
  Txt,
} from "@/components/common/ui";
import { preferences, useWallet } from "@/stores/wallet";
import { currencies } from "@/features/finance";
export default function Settings() {
  const p = useWallet((s) => s.data.settings);
  return (
    <Screen title="Settings">
      <Card>
        <Txt bold>Wallet currency</Txt>
        <Hint>
          Each currency has its own balance, transactions, goals and budgets.
          Switch back anytime. No conversion takes place.
        </Hint>
        <Choices
          items={currencies}
          value={p.currency}
          change={(currency) => preferences({ currency })}
        />
      </Card>
      <Card>
        <Txt bold>Appearance</Txt>
        <Choices
          items={["system", "light", "dark"] as const}
          value={p.theme}
          change={(theme) => preferences({ theme })}
        />
      </Card>
      <Button
        label="Manage categories"
        kind="soft"
        onPress={() => router.push("/settings/categories")}
      />
      <Button
        label="Sound & play"
        kind="soft"
        onPress={() => router.push("/settings/sound")}
      />
      <Button
        label="Monthly budgets"
        kind="soft"
        onPress={() => router.push("/budgets")}
      />
      <Button
        label="Savings goals"
        kind="soft"
        onPress={() => router.push("/savings")}
      />
      <Button
        label="Achievements"
        kind="soft"
        onPress={() => router.push("/achievements")}
      />
      <Button
        label="Cat studio"
        kind="soft"
        onPress={() => router.push("/achievements/closet")}
      />
    </Screen>
  );
}
