import { useClock } from "@/hooks/useClock";
import { play } from "@/services/audio/SoundManager";
import { Mascot } from "@/components/cat/Mascot";
import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import Delete from "lucide-react-native/icons/delete";
import {
  Button,
  Card,
  Choices,
  Field,
  Row,
  Screen,
  Txt,
} from "@/components/common/ui";
import { DateField } from "@/components/forms/DateField";
import { decimal, ledger, localTime, parseMoney } from "@/features/finance";
import { quip } from "@/features/cat/messages";
import { uid, useWallet, write, say } from "@/stores/wallet";
import type { Entry } from "@/database/schema";
import { useTheme, fonts } from "@/theme";
export function TransactionForm({
  entry,
  duplicate = false,
  income = false,
  back = false,
  reset,
}: {
  entry?: Entry;
  duplicate?: boolean;
  income?: boolean;
  back?: boolean;
  reset?: () => void;
}) {
  const w = useWallet((s) => s.data),
    t = useTheme(),
    c = entry?.currency ?? w.settings.currency,
    editing = entry && !duplicate;
  const [kind, setKind] = useState<Entry["kind"]>(
      entry?.kind ?? (income ? "Income" : "Expense"),
    ),
    [raw, setRaw] = useState(entry ? decimal(entry.amount, c) : ""),
    [note, setNote] = useState(entry?.note ?? ""),
    [chosenDate, setDate] = useState(editing ? entry.date : ""),
    [category, select] = useState(entry?.category ?? ""),
    [error, fail] = useState("");
  const now = useClock();
  const date = chosenDate || localTime(now);
  const [expanded, expand] = useState(false);
  const busy = useRef(false);
  const cats = w.categories.filter((x) => x.kind === kind);
  function key(k: string) {
    play("key");
    fail("");
    if (k === "⌫") return setRaw((s) => s.slice(0, -1));
    const next = k === "." && !raw ? "0." : raw + k;
    if (next.endsWith(".") && c !== "JPY" && !raw.includes("."))
      return setRaw(next);
    if (parseMoney(next, c) === null)
      return fail(quip("invalid") + " Check size and decimal places.");
    setRaw(next);
  }
  function save() {
    if (busy.current) return;
    const amount = parseMoney(raw, c);
    if (!amount) play("invalid");
    if (!cats.some((x) => x.id === category) && amount) play("missing");
    if (!amount)
      return fail(
        quip(!raw ? "empty" : amount === 0 ? "zero" : "invalid") +
          " Enter an amount above zero.",
      );
    if (!cats.some((x) => x.id === category))
      return fail(quip("category") + " Select a category.");
    const tx = {
      id: editing ? entry.id : uid(),
      kind,
      amount,
      date,
      category,
      currency: c,
      note: note.trim(),
    };
    busy.current = true;
    const ok = write(
      (old) => ({
        ...old,
        transactions: editing
          ? old.transactions.map((x) => (x.id === tx.id ? tx : x))
          : [...old.transactions, tx],
      }),
      true,
    );
    if (!ok) {
      busy.current = false;
      return;
    }
    const l = ledger(useWallet.getState().data, date),
      limits = l.budgets.filter((b) => !b.category || b.category === category);
    const event =
      kind === "Expense" && limits.some((b) => b.left < 0)
        ? "over"
        : kind === "Expense" && limits.some((b) => b.percent >= b.threshold)
          ? "warning"
          : editing
            ? "edited"
            : category === "expense-food" &&
                l.entries.filter(
                  (x) =>
                    x.category === category &&
                    x.date.startsWith(date.slice(0, 10)),
                ).length > 1
              ? "food"
              : kind;
    play(event);
    say(quip(event), event);
    if (back) router.dismissAll();
    else reset?.();
    router.navigate("/");
  }
  return (
    <Screen
      title={
        editing
          ? "Edit transaction"
          : duplicate
            ? "Duplicate"
            : "New transaction"
      }
      back={back}
    >
      <Choices
        items={["Expense", "Income"] as const}
        value={kind}
        change={(v) => {
          setKind(v);
          select("");
        }}
      />
      <View style={{ alignItems: "center" }}>
        <Txt size={14} bold color={t.muted}>
          {c}
        </Txt>
        <Txt
          size={44}
          numberOfLines={1}
          adjustsFontSizeToFit
          color={kind === "Income" ? t.green : t.ink}
        >
          {raw || "0"}
        </Txt>
      </View>
      <View style={{ gap: 7 }}>
        {["123", "456", "789", ".0⌫"].map((line) => (
          <Row key={line}>
            {Array.from(line).map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={k === "⌫" ? "Backspace" : k}
                onPress={() => key(k)}
                disabled={k === "." && c === "JPY"}
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  height: 52,
                  borderRadius: 16,
                  backgroundColor: pressed ? t.tint : t.card,
                })}
              >
                {k === "⌫" ? (
                  <Delete color={t.primary} />
                ) : (
                  <Txt size={25} style={{ fontFamily: fonts.bold }}>
                    {k}
                  </Txt>
                )}
              </Pressable>
            ))}
          </Row>
        ))}
      </View>
      <Choices
        more={expanded ? undefined : () => expand(true)}
        items={[
          ...cats
            .filter((x, i) => expanded || i < 4 || x.id === category)
            .map((x) => x.name),
        ]}
        value={cats.find((x) => x.id === category)?.name ?? ""}
        change={(v) => {
          select(cats.find((x) => x.name === v)!.id);
          fail("");
          expand(false);
        }}
      />
      {!!error && (
        <Row>
          <Mascot size={60} action="annoy" mood="Confused" />
          <Txt style={{ flex: 1 }} accessibilityRole="alert" color={t.red}>
            {error}
          </Txt>
        </Row>
      )}
      <Button label={"Save " + kind.toLowerCase()} onPress={save} />
      <Card>
        <DateField time value={date} change={setDate} />
        <Field
          label="Notes · optional"
          value={note}
          maxLength={300}
          onChangeText={setNote}
        />
        <Button
          kind="soft"
          label="Manage categories"
          onPress={() => router.push("/settings/categories")}
        />
      </Card>
      <Button
        label="Cancel"
        kind="soft"
        onPress={() => {
          if (back) router.back();
          else {
            reset?.();
            router.navigate("/");
          }
        }}
      />
    </Screen>
  );
}
