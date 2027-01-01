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
import { List } from "@/components/transactions/List";
import { DateField } from "@/components/forms/DateField";
import { useWallet } from "@/stores/wallet";
import { ledger } from "@/features/finance";
export default function History() {
  const w = useWallet((s) => s.data),
    [query, search] = useState(""),
    [filters, show] = useState(false),
    [category, pick] = useState(""),
    [kind, type] = useState("All"),
    [sort, order] = useState("Latest"),
    [from, start] = useState(""),
    [to, end] = useState(""),
    [limit, more] = useState(40);
  const cats = w.categories.filter((x) => kind === "All" || x.kind === kind);
  const results = ledger(w).entries.filter((x) => {
    const cat = cats.find((y) => y.id === x.category);
    return (
      cat &&
      (!category || category === cat.id) &&
      x.date >= from &&
      (!to || x.date.slice(0, 10) <= to) &&
      (cat.name + " " + x.note)
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  if (sort === "Oldest") results.reverse();
  if (sort === "Largest") results.sort((a, b) => b.amount - a.amount);
  if (sort === "Smallest") results.sort((a, b) => a.amount - b.amount);
  return (
    <Screen title="Transactions">
      <Field
        label={"Search · " + w.settings.currency}
        placeholder="Category or note"
        value={query}
        onChangeText={search}
      />
      <Button
        label={
          (filters ? "Hide filters" : "Filter & sort") +
          "  ·  " +
          results.length
        }
        kind="soft"
        onPress={() => show(!filters)}
      />
      {filters && (
        <Card>
          <Choices
            items={["All", "Income", "Expense"]}
            value={kind}
            change={(v) => {
              type(v);
              pick("");
            }}
          />
          <Choices
            items={cats.map(
              (x) => x.name + (kind === "All" ? " · " + x.kind : ""),
            )}
            value={
              cats
                .filter((x) => x.id === category)
                .map(
                  (x) => x.name + (kind === "All" ? " · " + x.kind : ""),
                )[0] ?? ""
            }
            change={(v) =>
              pick(
                cats.find(
                  (x) => x.name + (kind === "All" ? " · " + x.kind : "") === v,
                )!.id,
              )
            }
          />
          <Txt bold>Date range</Txt>
          <DateField label="From" value={from} change={start} />
          <DateField label="To" value={to} change={end} />
          {!!to && from > to && <Hint>Start must be before end.</Hint>}
          <Choices
            items={["Latest", "Oldest", "Largest", "Smallest"]}
            value={sort}
            change={order}
          />
          <Button
            label="Clear filters"
            kind="soft"
            onPress={() => {
              search("");
              pick("");
              start("");
              end("");
              type("All");
              order("Latest");
            }}
          />
        </Card>
      )}
      <Card>
        {results.length ? (
          <List items={results.slice(0, limit)} />
        ) : (
          <Hint>
            No matching entries. Try a different filter or add a transaction
            with +.
          </Hint>
        )}
        {results.length > limit && (
          <Button label="Show more" onPress={() => more(limit + 40)} />
        )}
      </Card>
    </Screen>
  );
}
