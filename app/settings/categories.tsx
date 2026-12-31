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
import { useWallet, uid, write } from "@/stores/wallet";
import type { Entry } from "@/database/schema";
export default function Categories() {
  const w = useWallet((s) => s.data),
    [name, set] = useState(""),
    [kind, pick] = useState<Entry["kind"]>("Expense"),
    [id, edit] = useState("");
  const cats = w.categories.filter((x) => x.kind === kind);
  const valid =
    !!name.trim() &&
    !cats.some(
      (x) => x.id !== id && x.name.toLowerCase() === name.trim().toLowerCase(),
    );
  const used =
    w.transactions.some((x) => x.category === id) ||
    w.budgets.some((x) => x.category === id);
  function clear() {
    edit("");
    set("");
  }
  return (
    <Screen title="Categories" back>
      <Choices
        items={["Expense", "Income"] as const}
        value={kind}
        change={(v) => {
          pick(v);
          clear();
        }}
      />
      <Card>
        <Field
          label={id ? "Rename category" : "New category"}
          value={name}
          maxLength={40}
          onChangeText={set}
        />
        <Button
          disabled={!valid}
          label={id ? "Rename" : "Create category"}
          onPress={() => {
            if (
              write((w) => ({
                ...w,
                categories: id
                  ? w.categories.map((x) =>
                      x.id === id ? { ...x, name: name.trim() } : x,
                    )
                  : [...w.categories, { kind, name: name.trim(), id: uid() }],
              }))
            )
              clear();
          }}
        />
        {!!id && <Button label="Cancel" kind="soft" onPress={clear} />}
        {!!id && !used && !id.startsWith(kind.toLowerCase() + "-") && (
          <Button
            kind="delete"
            label="Remove unused category"
            onPress={() => {
              write((w) => ({
                ...w,
                categories: w.categories.filter((x) => x.id !== id),
              }));
              clear();
            }}
          />
        )}
      </Card>
      <Txt bold>Tap to edit</Txt>
      <Hint>Renaming updates past transactions too.</Hint>
      <Choices
        items={cats.map((x) => x.name)}
        value={cats.find((x) => x.id === id)?.name ?? ""}
        change={(v) => {
          edit(cats.find((x) => x.name === v)!.id);
          set(v);
        }}
      />
    </Screen>
  );
}
