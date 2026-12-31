import { useLocalSearchParams } from "expo-router";
import { TransactionForm } from "@/components/transactions/Form";
import { useWallet } from "@/stores/wallet";
export default function Edit() {
  const { id, duplicate, kind } = useLocalSearchParams();
  const tx = useWallet((s) => s.data.transactions.find((x) => x.id === id));
  return (
    <TransactionForm
      entry={tx}
      duplicate={!!duplicate}
      income={kind === "Income"}
      back
    />
  );
}
