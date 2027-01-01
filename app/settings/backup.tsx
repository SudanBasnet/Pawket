import { useRef, useState } from "react";
import { Platform } from "react-native";
import { Alert } from "@/services/alerts";
import { router } from "expo-router";
import { Button, Card, Field, Hint, Screen, Txt } from "@/components/common/ui";
import { useWallet, write } from "@/stores/wallet";
import { initial } from "@/database/schema";
import { share, pickBackup } from "@/services/backup/files";
import type { Backup } from "@/services/backup/format";
import { useTheme } from "@/theme";
export default function BackupScreen() {
  const w = useWallet((s) => s.data),
    [pending, set] = useState<Backup>(),
    [word, type] = useState(""),
    busy = useRef(false),
    t = useTheme();
  async function file(action: "json" | "csv" | "import") {
    if (busy.current) return;
    busy.current = true;
    try {
      if (action === "import") {
        set(undefined);
        set(await pickBackup());
      } else await share(w, action);
    } catch {
      Alert.alert(
        action === "import" ? "Cannot read backup" : "Cannot share file",
        action === "import"
          ? "Select a valid Pawket v1 JSON file up to 32 MB. No data was changed."
          : "Check available storage and sharing options.",
      );
    } finally {
      busy.current = false;
    }
  }
  function replace(reset = false) {
    const source = reset ? initial() : pending?.wallet;
    if (!source) return;
    Alert.alert(
      reset ? "Erase all Pawket data?" : "Replace all wallet data?",
      "This affects every currency and cannot be undone. Save a backup first.",
      [
        { text: "Cancel" },
        {
          text: reset ? "Erase everything" : "Replace data",
          style: "destructive",
          onPress: () => {
            const done = write(
              (old) =>
                reset
                  ? source
                  : {
                      ...source,
                      settings: { ...source.settings, lock: old.settings.lock },
                    },
              false,
              true,
            );
            if (done && !reset) {
              set(undefined);
              router.dismissAll();
              router.navigate("/");
              Alert.alert("Backup restored");
            }
          },
        },
      ],
    );
  }
  return (
    <Screen title="Backup & restore" back>
      <Card>
        <Txt color={t.gold} bold>
          Exported files are unencrypted
        </Txt>
        <Hint>
          Files can include sensitive financial information and notes. Save them
          somewhere private. Back up before uninstalling or switching devices.
        </Hint>
        <Button
          label={
            Platform.OS === "web"
              ? "Download JSON backup"
              : "Share full JSON backup"
          }
          onPress={() => file("json")}
        />
        <Button
          label="Export transactions as CSV"
          kind="soft"
          onPress={() => file("csv")}
        />
      </Card>
      <Card>
        <Txt size={19} bold>
          Restore
        </Txt>
        <Hint>
          Preview a Pawket JSON backup first. Your current device lock setting
          stays in place.
        </Hint>
        <Button
          label="Choose backup"
          kind="soft"
          onPress={() => file("import")}
        />
        {pending && (
          <>
            <Txt bold>
              Version {pending.version} · {pending.created.slice(0, 10)}
            </Txt>
            <Hint>
              {pending.wallet.cat_profile.name} ·{" "}
              {pending.wallet.settings.currency} ·{" "}
              {pending.wallet.transactions.length} entries ·{" "}
              {pending.wallet.savings_goals.length} goals ·{" "}
              {pending.wallet.budgets.length} budgets ·{" "}
              {pending.wallet.user_achievements.length} badges
            </Hint>
            <Button
              label="Replace with this backup"
              kind="delete"
              onPress={() => replace()}
            />
            <Button label="Cancel" kind="soft" onPress={() => set(undefined)} />
          </>
        )}
      </Card>
      <Card>
        <Txt bold color={t.red}>
          Reset this wallet
        </Txt>
        <Hint>
          Deletes all records, settings, rewards and cat progress on this
          device. Exported copies remain.
        </Hint>
        <Field
          label="Type RESET to continue"
          autoCapitalize="characters"
          value={word}
          onChangeText={type}
        />
        <Button
          label="Reset all data"
          kind="delete"
          disabled={word !== "RESET"}
          onPress={() => replace(true)}
        />
      </Card>
    </Screen>
  );
}
