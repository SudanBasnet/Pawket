import type { PropsWithChildren } from "react";
export function WalletFrame({
  children,
}: PropsWithChildren<{ intro: boolean }>) {
  return <>{children}</>;
}
