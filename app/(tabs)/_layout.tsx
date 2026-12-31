import { play } from "@/services/audio/SoundManager";
import { Tabs } from "expo-router";
import { View, Platform } from "react-native";
import House from "lucide-react-native/icons/house";
import ArrowLeftRight from "lucide-react-native/icons/arrow-left-right";
import Plus from "lucide-react-native/icons/plus";
import ChartNoAxesColumn from "lucide-react-native/icons/chart-no-axes-column";
import Settings from "lucide-react-native/icons/settings";
import { fonts, useTheme } from "@/theme";
const screens = [
  ["index", "Home", House],
  ["transactions", "Transactions", ArrowLeftRight],
  ["add", "Add", Plus],
  ["statistics", "Statistics", ChartNoAxesColumn],
  ["settings", "Settings", Settings],
] as const;
export default function Navigation() {
  const t = useTheme();
  return (
    <Tabs
      screenListeners={{ tabPress: () => play("navigate") }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: {
          backgroundColor: t.card,
          borderTopColor: t.line,
          ...(Platform.OS === "web" ? { height: 70, paddingVertical: 9 } : {}),
        },
        tabBarLabelPosition: "below-icon",
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 10 },
      }}
    >
      {screens.map(([name, title, Icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarShowLabel: name !== "add",
            tabBarAccessibilityLabel: title,
            tabBarLabel: name === "add" ? () => null : undefined,
            tabBarIcon: ({ color }) =>
              name === "add" ? (
                <View
                  style={{
                    width: 54,
                    height: 54,
                    backgroundColor: "#6C5CE7",
                    borderRadius: 21,
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: -12,
                    boxShadow: "0 5px 12px #6C5CE740",
                  }}
                >
                  <Plus size={29} color="white" />
                </View>
              ) : (
                <Icon color={color} size={22} />
              ),
          }}
        />
      ))}
    </Tabs>
  );
}
