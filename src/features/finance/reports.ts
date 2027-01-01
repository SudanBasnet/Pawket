import { day, ledger, monthAt, shift, totals } from "./index";
import type { Wallet } from "@/database/schema";
export const periods = ["Day", "Week", "Month", "Year", "Custom"] as const;
export function interval(period: (typeof periods)[number], today = day()) {
  const offset = (new Date(today + "T12:00").getDay() + 6) % 7;
  return {
    from:
      period === "Year"
        ? today.slice(0, 4) + "-01-01"
        : period === "Day"
          ? today
          : period === "Week"
            ? shift(today, -offset)
            : today.slice(0, 7) + "-01",
    to: today,
  };
}
export function report(w: Wallet, from: string, to: string) {
  const { entries, opening } = ledger(w, to),
    rows = entries.filter((x) => x.date >= from && x.date.slice(0, 10) <= to),
    summary = totals(rows);
  const days = 1 + (Date.parse(to) - Date.parse(from)) / 86400000;
  const categories = Object.entries(summary.byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([id, value]) => ({
      name: w.categories.find((x) => x.id === id)!.name,
      value,
    }));
  const months = Array.from({ length: 12 }, (_, i) => monthAt(to, i - 11));
  const series = months.map((month) => ({
    name: month,
    value: totals(entries.filter((x) => x.date.startsWith(month))).expense,
  }));
  const baseline = opening + totals(entries.filter((x) => x.date < from)).net;
  const points = Math.min(12, days);
  const trend = Array.from({ length: points }, (_, i) => {
    const date = shift(from, Math.ceil((days * (i + 1)) / points) - 1);
    return {
      name: date,
      value:
        baseline + totals(rows.filter((x) => x.date.slice(0, 10) <= date)).net,
    };
  });
  return {
    summary,
    categories,
    series,
    trend,
    count: rows.length,
    average:
      days > 0
        ? Number(
            (BigInt(summary.expense) + BigInt(Math.floor(days / 2))) /
              BigInt(days),
          )
        : 0,
    change: series[11].value - series[10].value,
  };
}
