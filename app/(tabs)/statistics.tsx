import { useState } from "react";
import {
  Button,
  Card,
  Choices,
  Hint,
  Progress,
  Row,
  Screen,
  Txt,
} from "@/components/common/ui";
import { Chart } from "@/components/charts/Chart";
import { DateField } from "@/components/forms/DateField";
import { useTheme } from "@/theme";
import { useWallet } from "@/stores/wallet";
import { useClock } from "@/hooks/useClock";
import { day, ledger, ratio } from "@/features/finance";
import { interval, periods, report } from "@/features/finance/reports";
import { router } from "expo-router";
export default function Statistics() {
  const w = useWallet((s) => s.data),
    t = useTheme(),
    today = day(useClock()),
    [period, set] = useState<(typeof periods)[number]>("Month"),
    [custom, change] = useState(() => interval("Month"));
  const { from, to } = period === "Custom" ? custom : interval(period, today),
    { format, c } = ledger(w);
  const {
    count,
    summary: s,
    categories,
    series,
    trend,
    average,
    change: delta,
  } = report(w, from, to);
  return (
    <Screen title="Statistics">
      <Choices items={periods} value={period} change={set} />
      {period === "Custom" && (
        <Card>
          <Txt bold>From</Txt>
          <DateField
            value={from}
            change={(from) => change({ ...custom, from })}
          />
          <Txt bold>Through</Txt>
          <DateField value={to} change={(to) => change({ ...custom, to })} />
        </Card>
      )}
      <Hint>
        {c} · {from} — {to}
      </Hint>
      {from > to ? (
        <Txt color={t.red}>Choose an end date on or after the start.</Txt>
      ) : !count ? (
        <Card>
          <Txt bold>No activity in this period</Txt>
          <Hint>
            Choose a different range or add a transaction to see your trends.
          </Hint>
          <Button
            label="Add transaction"
            onPress={() => router.navigate("/add")}
          />
        </Card>
      ) : (
        <>
          <Card>
            <Txt bold>Income vs expenses</Txt>
            <Row>
              <Txt color={t.green} bold style={{ flex: 1 }}>
                {format(s.income)}
              </Txt>
              <Txt color={t.red} bold>
                {format(s.expense)}
              </Txt>
            </Row>
            <Progress
              track={t.red}
              color={t.green}
              percent={ratio(s.income, s.income + s.expense)}
            />
            <Hint>Savings rate</Hint>
            <Txt size={28}>{s.income ? s.rate + "%" : "—"}</Txt>
            <Hint>Daily average spent · {format(average)}</Hint>
            {!!categories.length && (
              <Hint>Highest spend · {categories[0].name}</Hint>
            )}
          </Card>
          <Chart
            data={categories}
            kind="ring"
            title="Spending by category"
            format={format}
          />
          <Chart
            data={trend}
            kind="line"
            title="Balance trend"
            format={format}
          />
        </>
      )}
      {from <= to && series.some((d) => d.value > 0) && (
        <>
          <Chart
            data={series}
            kind="bars"
            title="Spending · last 12 months"
            format={format}
          />
          <Hint>
            {to.slice(0, 7)} vs previous month · {delta > 0 ? "+" : ""}
            {format(delta)} in expenses
          </Hint>
        </>
      )}
    </Screen>
  );
}
