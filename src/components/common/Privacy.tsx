import { type PropsWithChildren, useEffect, useRef, useState } from "react";
import { AppState, Modal, View, Keyboard } from "react-native";
import LockKeyhole from "lucide-react-native/icons/lock-keyhole";
import { useWallet } from "@/stores/wallet";
import { authenticate } from "@/services/authentication";
import { useTheme } from "@/theme";
import { Button, Hint, Txt } from "./ui";
export function Privacy({ children }: PropsWithChildren) {
  const enabled = useWallet((s) => s.data.settings.lock),
    [locked, setLocked] = useState(enabled),
    [busy, setBusy] = useState(false),
    [failed, fail] = useState(false),
    t = useTheme();
  const generation = useRef(0);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        generation.current++;
        if (enabled) {
          Keyboard.dismiss();
          setLocked(true);
        }
      }
    });
    return () => sub.remove();
  }, [enabled]);
  async function unlock() {
    const start = generation.current;
    setBusy(true);
    const success = await authenticate();
    if (success && generation.current === start) {
      setLocked(false);
      fail(false);
    } else fail(true);
    setBusy(false);
  }
  const hidden = enabled && locked;
  return (
    <>
      <View
        style={{ flex: 1, opacity: hidden ? 0 : 1 }}
        importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
        accessibilityElementsHidden={hidden}
      >
        {children}
      </View>
      <Modal visible={hidden} onRequestClose={() => {}}>
        <View
          style={{
            flex: 1,
            padding: 32,
            justifyContent: "center",
            gap: 22,
            backgroundColor: t.bg,
          }}
        >
          <LockKeyhole size={46} color={t.primary} />
          <Txt size={30}>Pawket is locked</Txt>
          <Hint>Use device authentication to access your wallet.</Hint>
          {failed && (
            <Txt color={t.red}>
              Authentication was cancelled or unavailable. Try again.
            </Txt>
          )}
          <Button label="Unlock" onPress={unlock} disabled={busy} />
        </View>
      </Modal>
    </>
  );
}
