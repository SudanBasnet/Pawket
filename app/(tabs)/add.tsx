import { useIsFocused } from "expo-router/react-navigation";
import { TransactionForm } from "@/components/transactions/Form";
export default function Add() {
  return useIsFocused() ? <TransactionForm /> : null;
}
