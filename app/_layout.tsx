import { WalletFrame } from "@/components/common/WalletFrame";
import { Privacy } from "@/components/common/Privacy";
import { Celebration } from "@/components/animations/Celebration";
import { visit, useWallet, boot } from "@/stores/wallet";
import { AppState, ActivityIndicator, Platform } from "react-native";
import { startSound } from "@/services/audio/SoundManager";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts } from "expo-font";
import { Nunito_600SemiBold } from "@expo-google-fonts/nunito/600SemiBold";
import { Nunito_800ExtraBold } from "@expo-google-fonts/nunito/800ExtraBold";
import { Nunito_900Black } from "@expo-google-fonts/nunito/900Black";
import { useTheme } from "@/theme";
import { Screen, Button, Hint } from "@/components/common/ui";
export default function Layout() {
  const [ready, error] = useFonts({
      Nunito_600SemiBold,
      Nunito_800ExtraBold,
      Nunito_900Black,
    }),
    t = useTheme();
  const loaded = useWallet((s) => s.loaded),
    failed = useWallet((s) => s.failed),
    started = useWallet((s) => s.data.settings.ready);
  useEffect(() => {
    void boot();
  }, []);
  useEffect(() => {
    if (loaded) return startSound();
  }, [loaded]);
  useEffect(() => {
    if (!started) return;
    visit();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") visit();
    });
    return () => sub.remove();
  }, [started]);
  if (failed)
    return (
      <Screen title="Wallet unavailable">
        <Hint>
          Couldn’t read local storage. Your data has not been reset.{" "}
          {Platform.OS === "web"
            ? "Close other Pawket tabs, use a regular browser window on localhost or HTTPS and retry."
            : ""}
        </Hint>
        <Button label="Retry" onPress={boot} />
      </Screen>
    );
  if (!loaded || (!ready && !error))
    return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={t.dark ? "light" : "dark"} />
      <WalletFrame intro={!started}>
        <Privacy>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: t.bg },
            }}
          >
            <Stack.Protected guard={!started}>
              <Stack.Screen name="onboarding/index" />
            </Stack.Protected>
            <Stack.Protected guard={started}>
              {[
                "(tabs)",
                "transactions/details",
                "transactions/edit",
                "settings/categories",
                "settings/backup",
                "achievements/index",
                "achievements/closet",
                "budgets/index",
                "savings/index",
                "settings/sound",
              ].map((name) => (
                <Stack.Screen key={name} name={name} />
              ))}
            </Stack.Protected>
          </Stack>
          <Celebration />
        </Privacy>
      </WalletFrame>
    </GestureHandlerRootView>
  );
}
