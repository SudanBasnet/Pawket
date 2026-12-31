import { useState } from "react";
import { Alert } from "@/services/alerts";
import {
  Button,
  Card,
  Choices,
  Field,
  Hint,
  Progress,
  Row,
  Screen,
  Txt,
} from "@/components/common/ui";
import { DateField } from "@/components/forms/DateField";
import {
  goalProgress,
  day,
  decimal,
  ledger,
  parseMoney,
} from "@/features/finance";
import { quip } from "@/features/cat/messages";
import type { Goal } from "@/database/schema";
import { say, uid, useWallet, write } from "@/stores/wallet";
import { play } from "@/services/audio/SoundManager";
import { useTheme } from "@/theme";
function celebrate() {
  play("goal");
  say(quip("goal"), "goal");
  Alert.alert("Goal complete! 🎉", quip("goal"));
}
function SavingsCard({
  g,
  edit,
}: {
  g: ReturnType<typeof goalProgress>;
  edit: () => void;
}) {
  const [raw, set] = useState(""),
    t = useTheme(),
    amount = parseMoney(raw, g.currency),
    { format } = ledger(useWallet((s) => s.data));
  function contribute(sign: number) {
    if (!amount) return;
    const done = write(
      (w) => ({
        ...w,
        savings_contributions: [
          ...w.savings_contributions,
          { id: uid(), goal: g.id, amount: amount * sign, date: day() },
        ],
      }),
      true,
    );
    if (!done) return;
    set("");
    if (g.saved < g.amount && g.saved + sign * amount >= g.amount) celebrate();
    else play("save");
  }
  return (
    <Card>
      <Txt size={20} bold>
        {g.icon} {g.name} · {g.percent}%
      </Txt>
      <Progress percent={g.percent} color={t.green} />
      <Hint>
        {format(g.saved)} of {format(g.amount)}{" "}
        {g.target ? "· by " + g.target : ""}
      </Hint>
      {!g.archived && (
        <>
          <Field
            label="Contribution"
            value={raw}
            onChangeText={set}
            keyboardType="decimal-pad"
          />
          <Row>
            <Button
              flex
              kind="income"
              label="Add"
              disabled={!amount}
              onPress={() => contribute(1)}
            />
            <Button
              flex
              kind="soft"
              label="Withdraw"
              disabled={!amount || amount > g.saved}
              onPress={() => contribute(-1)}
            />
          </Row>
          <Button label="Edit goal" kind="soft" onPress={edit} />
        </>
      )}
      <Button
        kind="soft"
        label={g.archived ? "Restore goal" : "Archive goal"}
        onPress={() =>
          write((w) => ({
            ...w,
            savings_goals: w.savings_goals.map((x) =>
              x.id === g.id ? { ...x, archived: x.archived ? 0 : 1 } : x,
            ),
          }))
        }
      />
    </Card>
  );
}
export default function Savings() {
  const w = useWallet((s) => s.data),
    { c, goals } = ledger(w),
    [target, date] = useState(""),
    [name, setName] = useState(""),
    [raw, set] = useState(""),
    [icon, pick] = useState<Goal["icon"]>("🌴"),
    [editing, edit] = useState(""),
    [archived, toggle] = useState(false);
  const amount = parseMoney(raw, c),
    visible = goals.filter((g) => !!g.archived === archived);
  function fill(g?: Goal) {
    edit(g?.id ?? "");
    setName(g?.name ?? "");
    set(g ? decimal(g.amount, c) : "");
    pick(g?.icon ?? "🌴");
    date(g?.target ?? "");
  }
  function save() {
    if (!amount || !name.trim()) return;
    const goal: Goal = {
      id: editing || uid(),
      amount,
      currency: c,
      name: name.trim(),
      icon,
      target: target || null,
      archived: 0,
    };
    if (
      write((w) => ({
        ...w,
        savings_goals: editing
          ? w.savings_goals.map((x) => (x.id === editing ? goal : x))
          : [...w.savings_goals, goal],
      }))
    ) {
      const previous = goals.find((x) => x.id === editing);
      if (
        previous &&
        previous.saved < previous.amount &&
        previous.saved >= amount
      )
        celebrate();
      else play("save");
      fill();
      toggle(false);
    }
  }
  return (
    <Screen title="Savings goals" back>
      <Hint>
        Set money aside within your wallet. Contributions and withdrawals never
        change income, expenses or the total balance.
      </Hint>
      <Choices
        items={["Active", "Archived"]}
        value={archived ? "Archived" : "Active"}
        change={(v) => {
          fill();
          toggle(v === "Archived");
        }}
      />
      {!visible.length && <Hint>No goals here yet.</Hint>}
      {visible
        .filter((g) => g.id !== editing)
        .map((g) => (
          <SavingsCard key={g.id} g={g} edit={() => fill(g)} />
        ))}
      {!archived && (
        <Card>
          <Txt bold>{editing ? "Edit goal" : "New goal"}</Txt>
          <Field
            label="Name"
            maxLength={40}
            value={name}
            onChangeText={setName}
          />
          <Choices
            items={["🏠", "🌴", "🎓", "🚗", "🛟", "🎁"] as const}
            value={icon}
            change={pick}
          />
          <Field
            label={"Target · " + c}
            keyboardType="decimal-pad"
            value={raw}
            onChangeText={set}
          />
          <DateField
            label="Optional target date"
            value={target}
            change={date}
          />
          {!!target && (
            <Button label="Clear date" kind="soft" onPress={() => date("")} />
          )}
          <Button
            label="Save goal"
            disabled={!amount || !name.trim()}
            onPress={save}
          />
          {!!editing && (
            <Button kind="soft" label="Cancel" onPress={() => fill()} />
          )}
        </Card>
      )}
    </Screen>
  );
}
