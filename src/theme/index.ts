import { useColorScheme } from "react-native";
import { create } from "zustand";
export const appearance = create<{
  theme: "system" | "light" | "dark";
  reduced: boolean;
}>(() => ({ theme: "system", reduced: false }));
export const spacing = { page: 20, card: 18, gap: 12 };
export const fonts = {
  regular: "Nunito_600SemiBold",
  bold: "Nunito_800ExtraBold",
  heavy: "Nunito_900Black",
};
const light = {
  dark: false,
  bg: "#F8F7FC",
  card: "#fff",
  ink: "#24203E",
  muted: "#665F80",
  line: "#E9E5F3",
  primary: "#624DDB",
  tint: "#EEEAFE",
  green: "#008464",
  red: "#C83E57",
  gold: "#A9580C",
  mint: "#DBF8EF",
  rose: "#FFE8EC",
};
const dark = {
  dark: true,
  bg: "#171827",
  card: "#242638",
  ink: "#FBFAFF",
  muted: "#C2BDD9",
  line: "#393A51",
  primary: "#BAADFF",
  tint: "#3B355E",
  green: "#61E8BD",
  red: "#FF929F",
  gold: "#FFC267",
  mint: "#193F3D",
  rose: "#482D40",
};
export function useTheme() {
  const system = useColorScheme(),
    choice = appearance((s) => s.theme);
  return (choice === "system" ? system : choice) === "dark" ? dark : light;
}
