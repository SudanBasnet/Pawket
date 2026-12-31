import { initial } from "./schema";
import { day, localTime, shift } from "@/features/finance";
export function sampleWallet() {
  const w = initial();
  w.settings.ready = true;
  w.settings.openings.AUD = 32500;
  w.budgets = [
    {
      id: "limit",
      category: null,
      currency: "AUD",
      since: day(),
      amount: 160000,
      threshold: 80,
    },
  ];
  w.transactions = [
    ["income-salary", 360000],
    ["expense-transport", 620],
    ["expense-food", 1875],
    ["expense-groceries", 8950],
  ].map(([category, amount], i) => ({
    id: "sample-" + i,
    category: String(category),
    currency: "AUD",
    amount: Number(amount),
    kind: i ? "Expense" : "Income",
    note: "Sample",
    date: localTime(),
  }));
  w.savings_goals = [
    {
      id: "trip",
      name: "Island escape",
      icon: "🌴",
      currency: "AUD",
      amount: 200000,
      target: shift(day(), 60),
      archived: 0,
    },
  ];
  w.savings_contributions = [
    { id: "start", amount: 78000, date: day(), goal: "trip" },
  ];
  return w;
}
