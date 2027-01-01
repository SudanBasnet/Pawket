import { Platform } from "react-native";
import { Alert } from "@/services/alerts";
import { authenticate } from "@/services/authentication";
import { router } from "expo-router";
import {
  Button,
  Toggle,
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
        <Txt bold>Privacy</Txt>
        <Toggle
          label="Hide balances"
          value={p.hidden}
          change={(hidden) => preferences({ hidden })}
        />
        {Platform.OS === "web" ? (
          <Hint>
            This wallet is stored in this browser. Clearing site data removes
            it. Export a backup first. Biometric lock is available in the mobile
            app.
          </Hint>
        ) : (
          <>
            <Toggle
              label="Biometric app lock"
              value={p.lock}
              change={async (lock) => {
                if (await authenticate(lock)) preferences({ lock });
                else
                  Alert.alert(
                    "Lock unchanged",
                    "Use a device with enrolled Face ID or fingerprint. Authentication must succeed before changing this setting.",
                  );
              }}
            />
            <Hint>
              Locks when Pawket enters the background. Device passcode fallback
              may be available. The lock protects app access. Files and database
              contents are not encrypted by Pawket.
            </Hint>
          </>
        )}
      </Card>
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
      <Button
        label="Backup, restore & reset"
        kind="soft"
        onPress={() => router.push("/settings/backup")}
      />
    </Screen>
  );
}
