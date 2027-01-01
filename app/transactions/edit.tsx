import { Screen } from "@/components/common/ui";
import { useLocalSearchParams } from "expo-router";
import { TransactionForm } from "@/components/transactions/Form";
import { useWallet } from "@/stores/wallet";
export default function Edit() {
  const { id, duplicate, kind } = useLocalSearchParams();
  const tx = useWallet((s) => s.data.transactions.find((x) => x.id === id));
  const currency = useWallet((s) => s.data.settings.currency);
  if (id && tx?.currency !== currency)
    return <Screen back title="Entry unavailable in this wallet" />;
  return (
    <TransactionForm
      entry={tx}
      duplicate={!!duplicate}
      income={kind === "Income"}
      back
    />
  );
}
