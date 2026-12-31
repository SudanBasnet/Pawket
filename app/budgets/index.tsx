import { useState } from "react";
import { Alert } from "@/services/alerts";
import {
  Button,
  Card,
  Choices,
  Field,
  Hint,
  Progress,
  Screen,
  Txt,
} from "@/components/common/ui";
import { day, decimal, ledger, parseMoney } from "@/features/finance";
import { useTheme } from "@/theme";
import { uid, useWallet, write } from "@/stores/wallet";
import { play } from "@/services/audio/SoundManager";
export default function Budgets() {
  const w = useWallet((s) => s.data),
    { budgets, c, format } = ledger(w),
    t = useTheme();
  const cats = w.categories.filter((x) => x.kind === "Expense");
  const overall = budgets.find((b) => !b.category);
  const [category, select] = useState<string | null>(null),
    [raw, set] = useState(overall ? decimal(overall.amount, c) : ""),
    [threshold, warn] = useState(String(overall?.threshold ?? 80));
  const current = budgets.find((b) => b.category === category);
  function pick(id: string | null) {
    const b = budgets.find((x) => x.category === id);
    select(id);
    set(b ? decimal(b.amount, c) : "");
    warn(String(b?.threshold ?? 80));
  }
  const amount = parseMoney(raw, c),
    valid = /^([1-9]\d?|100)$/.test(threshold);
  function save() {
    if (!amount || !valid) return;
    const row = {
      id: current?.id ?? uid(),
      amount,
      currency: c,
      category,
      threshold: Number(threshold),
      since: current?.amount === amount ? current.since : day(),
    };
    if (
      write((w) => ({
        ...w,
        budgets: [...w.budgets.filter((x) => x.id !== row.id), row],
      }))
    ) {
      play("save");
      Alert.alert("Budget saved", "This limit repeats each calendar month.");
    }
  }
  return (
    <Screen back title="Monthly budgets">
      {budgets.map((b) => (
        <Card key={b.id}>
          <Txt bold size={19}>
            {cats.find((x) => x.id === b.category)?.name ?? "All expenses"} ·{" "}
            {b.percent}%
          </Txt>
          <Progress
            percent={b.percent}
            color={
              b.left < 0 ? t.red : b.percent >= b.threshold ? t.gold : t.green
            }
          />
          <Hint>
            {format(b.spent)} of {format(b.amount)} · {format(Math.abs(b.left))}{" "}
            {b.left < 0 ? "over" : "left"}
          </Hint>
          {b.percent >= b.threshold && (
            <Txt color={b.left < 0 ? t.red : t.gold}>
              {b.left < 0
                ? "Limit exceeded. You can still record expenses."
                : "You’ve reached your " + b.threshold + "% reminder."}
            </Txt>
          )}
          <Button
            label="Edit limit"
            kind="soft"
            onPress={() => pick(b.category)}
          />
        </Card>
      ))}
      <Card>
        <Txt bold>
          {current ? "Update limit" : "New limit"} · {c}
        </Txt>
        <Hint>Category limits sit inside your overall budget.</Hint>
        <Button
          kind={!category ? "primary" : "soft"}
          label="All expenses"
          onPress={() => pick(null)}
        />
        <Choices
          items={cats.map((x) => x.name)}
          value={cats.find((x) => x.id === category)?.name ?? ""}
          change={(v) => pick(cats.find((x) => x.name === v)!.id)}
        />
        <Field
          label="Spending limit"
          keyboardType="decimal-pad"
          value={raw}
          onChangeText={set}
        />
        <Field
          label="Warn at (%) · 1 to 100"
          value={threshold}
          maxLength={3}
          keyboardType="number-pad"
          onChangeText={warn}
        />
        <Button
          label="Save budget"
          disabled={!amount || !valid}
          onPress={save}
        />
        {current && (
          <Button
            kind="delete"
            label="Remove limit"
            onPress={() =>
              Alert.alert("Remove this limit?", undefined, [
                { text: "Cancel" },
                {
                  text: "Remove",
                  style: "destructive",
                  onPress: () => {
                    write((w) => ({
                      ...w,
                      budgets: w.budgets.filter((b) => b.id !== current.id),
                    }));
                    set("");
                  },
                },
              ])
            }
          />
        )}
      </Card>
    </Screen>
  );
}
