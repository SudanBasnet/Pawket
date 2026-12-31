import { useState } from "react";
import { TransactionForm } from "@/components/transactions/Form";
import { useWallet } from "@/stores/wallet";
export default function Add() {
  const c = useWallet((s) => s.data.settings.currency),
    [version, refresh] = useState(0);
  return (
    <TransactionForm key={c + version} reset={() => refresh((x) => x + 1)} />
  );
}
