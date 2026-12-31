import { File, Paths } from "expo-file-system";
import { getDocumentAsync } from "expo-document-picker";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import type { Wallet } from "@/database/schema";
import { csv, encode, decode } from "./format";
export async function share(w: Wallet, kind: "json" | "csv") {
  if (!(await isAvailableAsync())) throw Error("Sharing unavailable");
  const file = new File(Paths.cache, "pawket-" + Date.now() + "." + kind);
  try {
    file.create();
    await file.write(kind === "json" ? encode(w) : csv(w));
    await shareAsync(file.uri, {
      mimeType: kind === "json" ? "application/json" : "text/csv",
      UTI:
        kind === "json" ? "public.json" : "public.comma-separated-values-text",
    });
  } finally {
    // Android sharing targets may read the content URI after the sheet closes.
    setTimeout(() => {
      try {
        if (file.exists) file.delete();
      } catch {
        /* Temporary cache may already be cleared. */
      }
    }, 120000);
  }
}
export async function pickBackup() {
  const result = await getDocumentAsync({
    type: "application/json",
    copyToCacheDirectory: true,
  });
  if (result.canceled) return;
  const file = new File(result.assets[0].uri);
  try {
    if (!file.size || file.size > 32 * 1024 * 1024)
      throw Error("Unsupported file size");
    return decode(await file.text());
  } finally {
    if (
      file.uri.startsWith(Paths.cache.uri.replace(/\/$/, "") + "/") &&
      file.exists
    )
      file.delete();
  }
}
