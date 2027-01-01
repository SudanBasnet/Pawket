import type { Wallet } from "@/database/schema";
import { csv, decode, encode } from "./format";
export async function share(w: Wallet, kind: "json" | "csv") {
  const blob = new Blob([kind === "json" ? encode(w) : csv(w)], {
    type: kind === "json" ? "application/json" : "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pawket-" + Date.now() + "." + kind;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
export async function pickBackup() {
  const file = await new Promise<File | undefined>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = () => resolve(input.files?.[0]);
    input.oncancel = () => resolve(undefined);
    input.click();
  });
  if (!file) return;
  if (!file.size || file.size > 32 * 1024 * 1024)
    throw Error("Unsupported file size");
  return decode(await file.text());
}
