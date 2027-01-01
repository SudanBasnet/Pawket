import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  useFonts,
  Nunito_600SemiBold,
  Nunito_800ExtraBold,
  Nunito_900Black,
} from "@expo-google-fonts/nunito";
import { useTheme } from "@/theme";
export default function Layout() {
  const [ready, error] = useFonts({
      Nunito_600SemiBold,
      Nunito_800ExtraBold,
      Nunito_900Black,
    }),
    t = useTheme();
  if (!ready && !error) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={t.dark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: t.bg },
        }}
      />
    </GestureHandlerRootView>
  );
}
