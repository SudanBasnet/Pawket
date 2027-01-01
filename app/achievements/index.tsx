import Award from "lucide-react-native/icons/award";
import LockKeyhole from "lucide-react-native/icons/lock-keyhole";
import { router } from "expo-router";
import {
  Button,
  Card,
  Hint,
  Progress,
  Row,
  Screen,
  Txt,
} from "@/components/common/ui";
import { useWallet } from "@/stores/wallet";
import { rank, badges } from "@/features/achievements";
import { useTheme } from "@/theme";
import { View } from "react-native";
export default function Achievements() {
  const t = useTheme(),
    w = useWallet((s) => s.data),
    { earned, level, xp } = rank(w);
  return (
    <Screen title="Achievements" back>
      <Card style={{ backgroundColor: t.tint }}>
        <Txt size={25}>
          Level {level} · {xp} XP
        </Txt>
        <Progress percent={(xp % 200) / 2} />
        <Hint>
          {earned.size} of {badges.length} badges · {200 - (xp % 200)} XP to
          level up
        </Hint>
        <Button
          label="Dress up your cat"
          onPress={() => router.push("/achievements/closet")}
        />
      </Card>
      <Hint>
        Track real activity at your own pace. There’s no prize for spending
        more. Savings milestones use whole units of one currency.
      </Hint>
      {badges.map((b) => {
        const owned = earned.has(b.id),
          secret = b.hidden && !owned;
        return (
          <Card key={b.id}>
            <Row>
              {owned ? (
                <Award color={t.gold} size={34} />
              ) : (
                <LockKeyhole color={t.muted} />
              )}
              <View style={{ flex: 1 }}>
                <Txt bold>{secret ? "Secret badge" : b.title}</Txt>
                <Hint>
                  {secret ? "Keep exploring" : b.hint}
                  {b.reward ? " · " + b.reward : ""}
                </Hint>
              </View>
              <Txt color={owned ? t.green : t.muted} bold>
                {b.xp} XP
              </Txt>
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
