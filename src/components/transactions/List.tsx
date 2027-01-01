import { Pressable, View } from "react-native";
import { router } from "expo-router";
import ArrowDownLeft from "lucide-react-native/icons/arrow-down-left";
import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import { Hint, Row, Txt } from "@/components/common/ui";
import type { Entry } from "@/database/schema";
import { money } from "@/features/finance";
import { useTheme } from "@/theme";
import { useWallet } from "@/stores/wallet";
export function List({ items }: { items: Entry[] }) {
  const t = useTheme(),
    w = useWallet((s) => s.data);
  return (
    <>
      {items.map((x) => {
        const up = x.kind === "Income",
          Icon = up ? ArrowDownLeft : ArrowUpRight,
          color = up ? t.green : t.red;
        return (
          <Pressable
            key={x.id}
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/transactions/details",
                params: { id: x.id },
              })
            }
          >
            <Row style={{ minHeight: 54 }}>
              <View
                style={{
                  backgroundColor: up ? t.mint : t.rose,
                  padding: 11,
                  borderRadius: 16,
                }}
              >
                <Icon color={color} size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt bold numberOfLines={1}>
                  {w.categories.find((a) => a.id === x.category)?.name}
                </Txt>
                <Hint>{x.date.slice(0, 10)}</Hint>
              </View>
              <Txt bold color={color} style={{ flexShrink: 1 }}>
                {w.settings.hidden
                  ? "••••"
                  : (up ? "+" : "−") + money(x.amount, x.currency)}
              </Txt>
            </Row>
          </Pressable>
        );
      })}
    </>
  );
}
