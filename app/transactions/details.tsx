import { play } from "@/services/audio/SoundManager";
import { Alert } from "@/services/alerts";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Card, Hint, Screen, Txt } from "@/components/common/ui";
import { money } from "@/features/finance";
import { quip } from "@/features/cat/messages";
import { useWallet, write, say } from "@/stores/wallet";
export default function Details() {
  const { id } = useLocalSearchParams(),
    w = useWallet((s) => s.data),
    x = w.transactions.find((a) => a.id === id);
  if (!x || x.currency !== w.settings.currency)
    return <Screen back title="Transaction unavailable" />;
  return (
    <Screen title={x.kind} back>
      <Card>
        <Hint>
          {x.currency} · {x.date.replace("T", " ")}
        </Hint>
        <Txt size={32}>{money(x.amount, x.currency)}</Txt>
        <Txt bold>{w.categories.find((y) => y.id === x.category)?.name}</Txt>
        <Txt selectable>{x.note}</Txt>
      </Card>
      <Button
        label="Edit"
        onPress={() =>
          router.push({ pathname: "/transactions/edit", params: { id: x.id } })
        }
      />
      <Button
        label="Duplicate"
        kind="soft"
        onPress={() =>
          router.push({
            pathname: "/transactions/edit",
            params: { id: x.id, duplicate: "1" },
          })
        }
      />
      <Button
        label="Delete"
        kind="delete"
        onPress={() =>
          Alert.alert("Delete transaction?", "This will update your balance.", [
            { text: "Cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => {
                if (
                  write((w) => ({
                    ...w,
                    transactions: w.transactions.filter((y) => y.id !== id),
                  }))
                ) {
                  play("deleted");
                  say(quip("deleted"));
                  router.back();
                }
              },
            },
          ])
        }
      />
    </Screen>
  );
}
