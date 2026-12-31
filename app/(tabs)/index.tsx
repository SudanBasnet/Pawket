import { Companion } from "@/components/cat/Companion";
import { Pressable, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Volume2 from "lucide-react-native/icons/volume-2";
import VolumeX from "lucide-react-native/icons/volume-x";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import ArrowDownLeft from "lucide-react-native/icons/arrow-down-left";
import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import Flame from "lucide-react-native/icons/flame";
import {
  Button,
  Card,
  Hint,
  IconButton,
  Progress,
  Row,
  Screen,
  Txt,
} from "@/components/common/ui";
import { List } from "@/components/transactions/List";
import { useWallet, preferences, demo } from "@/stores/wallet";
import { ledger, streak, day } from "@/features/finance";
import { useClock } from "@/hooks/useClock";
import { useTheme } from "@/theme";
export default function Home() {
  const t = useTheme(),
    now = useClock(),
    hour = now.getHours(),
    w = useWallet((s) => s.data),
    { budget, balance, entries, month, format, c, goals } = ledger(w, day(now));
  const { sound, hidden } = w.settings,
    EyeIcon = hidden ? EyeOff : Eye,
    show = (n: number) => (hidden ? "••••" : format(n)),
    goal = goals.find((g) => !g.archived);
  return (
    <Screen>
      <Row>
        <View style={{ flex: 1 }}>
          <Txt size={14} color={t.primary} bold>
            {demo ? "PAWKET · DEMO" : "PAWKET"}
          </Txt>
          <Txt size={25}>
            Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}
          </Txt>
        </View>
        <IconButton
          label={sound ? "Mute" : "Unmute"}
          icon={sound ? Volume2 : VolumeX}
          onPress={() => preferences({ sound: !sound })}
        />
      </Row>
      <LinearGradient
        colors={["#7259EB", "#5340C8"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 21, borderRadius: 28, gap: 8, overflow: "hidden" }}
      >
        <View
          style={{
            position: "absolute",
            right: -64,
            top: -84,
            width: 230,
            height: 230,
            borderRadius: 120,
            borderColor: "#FFFFFF10",
            borderWidth: 38,
          }}
        />
        <Row>
          <Txt color="#F4F1FF" bold style={{ flex: 1 }}>
            Total balance · {c}
          </Txt>
          <Pressable
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show balance" : "Hide balance"}
            onPress={() => preferences({ hidden: !hidden })}
          >
            <EyeIcon size={22} color="white" />
          </Pressable>
        </Row>
        <Txt size={39} adjustsFontSizeToFit numberOfLines={1} color="white">
          {show(balance)}
        </Txt>
        <Txt color="#F4F1FF" size={13}>
          THIS MONTH
        </Txt>
        <Row>
          {(["Income", "Expenses"] as const).map((k, i) => (
            <View key={k} style={{ flex: 1, gap: 4 }}>
              <Row>
                {i ? (
                  <ArrowUpRight color="#FFD1DC" size={18} />
                ) : (
                  <ArrowDownLeft color="#96FFDE" size={18} />
                )}
                <Txt size={14} color="white">
                  {k}
                </Txt>
              </Row>
              <Txt
                numberOfLines={1}
                adjustsFontSizeToFit
                size={19}
                color="white"
                bold
              >
                {show(i ? month.expense : month.income)}
              </Txt>
            </View>
          ))}
        </Row>
      </LinearGradient>
      <Companion hour={hour} />
      <Row>
        <Button
          flex
          icon={ArrowDownLeft}
          kind="income"
          label="Income"
          onPress={() => router.push("/transactions/edit?kind=Income")}
        />
        <Button
          flex
          icon={ArrowUpRight}
          kind="expense"
          label="Expense"
          onPress={() => router.push("/transactions/edit?kind=Expense")}
        />
      </Row>
      <Card>
        <Row>
          <Flame color={t.gold} size={21} />
          <Txt bold style={{ flex: 1 }}>
            {streak(w.daily_activity.map((x) => x.id))} day streak
          </Txt>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/achievements")}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Txt color={t.primary} bold>
              Badges ›
            </Txt>
          </Pressable>
        </Row>
        <SectionLink
          title="Monthly budget"
          value={budget ? budget.percent + "%" : "Set limit"}
          onPress={() => router.push("/budgets")}
        />
        {budget ? (
          <>
            <Progress
              percent={budget.percent}
              color={
                budget.left < 0
                  ? t.red
                  : budget.percent >= budget.threshold
                    ? t.gold
                    : t.primary
              }
            />
            <Hint>
              {show(Math.abs(budget.left))}{" "}
              {budget.left < 0 ? "over budget" : "left"}
            </Hint>
          </>
        ) : (
          <Hint>No limit set</Hint>
        )}
        <SectionLink
          title="Savings goals"
          value={goal ? goal.percent + "%" : "New goal"}
          onPress={() => router.push("/savings")}
        />
        {goal ? (
          <>
            <Progress color={t.green} percent={goal.percent} />
            <Hint>
              {goal.icon} {goal.name} · {show(goal.saved)} of{" "}
              {show(goal.amount)}
            </Hint>
          </>
        ) : (
          <Hint>No active goals</Hint>
        )}
      </Card>
      <Card>
        <Row>
          <Txt bold size={19} style={{ flex: 1 }}>
            Recent activity
          </Txt>
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => router.navigate("/transactions")}
          >
            <Txt bold color={t.primary}>
              View all
            </Txt>
          </Pressable>
        </Row>
        {entries.length ? (
          <List items={entries.slice(0, 4)} />
        ) : (
          <Hint>Tap + to record your first income or expense.</Hint>
        )}
      </Card>
    </Screen>
  );
}

function SectionLink({
  title,
  value,
  onPress,
}: {
  title: string;
  value: string;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Row style={{ minHeight: 44, borderTopWidth: 1, borderTopColor: t.line }}>
        <Txt bold style={{ flex: 1 }}>
          {title}
        </Txt>
        <Txt bold color={t.primary}>
          {value} ›
        </Txt>
      </Row>
    </Pressable>
  );
}
