import { play } from "@/services/audio/SoundManager";
import { type PropsWithChildren, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  Switch,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { type LucideIcon } from "lucide-react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { appearance, fonts, spacing, useTheme } from "@/theme";
export function Txt({
  size = 16,
  bold = false,
  color,
  style,
  ...props
}: TextProps & { size?: number; bold?: boolean; color?: string }) {
  const t = useTheme();
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily:
            size >= 24 ? fonts.heavy : bold ? fonts.bold : fonts.regular,
          fontSize: size,
          color: color ?? t.ink,
        },
        style,
      ]}
    />
  );
}
export function Hint({ children }: PropsWithChildren) {
  const t = useTheme();
  return (
    <Txt size={14} color={t.muted}>
      {children}
    </Txt>
  );
}
export function Row({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  return (
    <View
      style={{ flexDirection: "row", alignItems: "center", gap: 10, ...style }}
    >
      {children}
    </View>
  );
}
export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  const t = useTheme();
  return (
    <View
      style={{
        padding: spacing.card,
        gap: spacing.gap,
        backgroundColor: t.card,
        borderRadius: 24,
        boxShadow: "0 4px 16px #311B7708",
        ...style,
      }}
    >
      {children}
    </View>
  );
}
type Action = {
  onPress: () => void;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
};
export function Button({
  onPress,
  label,
  icon: Icon,
  disabled,
  kind = "primary",
  flex = false,
}: Action & {
  kind?: "primary" | "soft" | "delete" | "income" | "expense";
  flex?: boolean;
}) {
  const t = useTheme(),
    color =
      kind === "primary"
        ? "#fff"
        : kind === "soft"
          ? t.primary
          : kind === "income"
            ? t.green
            : t.red;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={() => {
        play(label === "Cancel" ? "cancel" : "button");
        onPress();
      }}
      style={({ pressed }) => ({
        flex: flex ? 1 : undefined,
        borderRadius: 17,
        backgroundColor:
          kind === "primary"
            ? "#6C5CE7"
            : kind === "soft"
              ? t.tint
              : kind === "income"
                ? t.mint
                : t.rose,
        minHeight: 50,
        padding: 11,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 6,
        opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
      })}
    >
      {Icon && <Icon size={19} color={color} />}
      <Txt bold style={{ flexShrink: 1, textAlign: "center" }} color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}
export function IconButton({
  label,
  icon: Icon,
  onPress,
}: Required<Pick<Action, "label" | "icon" | "onPress">>) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        width: 46,
        height: 46,
        borderRadius: 18,
        backgroundColor: t.card,
        alignItems: "center",
        justifyContent: "center",
      }}
      onPress={() => {
        play(label === "Cancel" ? "cancel" : "button");
        onPress();
      }}
    >
      <Icon color={t.ink} size={22} />
    </Pressable>
  );
}
export function Screen({
  children,
  title,
  back = false,
  right,
}: PropsWithChildren<{ title?: string; back?: boolean; right?: ReactNode }>) {
  const t = useTheme();
  return (
    <SafeAreaView
      edges={
        back ? ["top", "bottom", "left", "right"] : ["top", "left", "right"]
      }
      style={{ flex: 1, backgroundColor: t.bg }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            width: "100%",
            maxWidth: 720,
            alignSelf: "center",
            padding: spacing.page,
            paddingBottom: 40,
            gap: 16,
          }}
        >
          {title && (
            <Row>
              {back && (
                <IconButton
                  icon={ChevronLeft}
                  label="Back"
                  onPress={() =>
                    router.canGoBack() ? router.back() : router.replace("/")
                  }
                />
              )}
              <Txt accessibilityRole="header" size={26} style={{ flex: 1 }}>
                {title}
              </Txt>
              {right}
            </Row>
          )}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 5 }}>
      <Txt size={14} bold>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.muted}
        maxLength={120}
        {...props}
        style={{
          color: t.ink,
          borderRadius: 15,
          borderWidth: 1,
          borderColor: t.line,
          padding: 13,
          fontFamily: fonts.regular,
          fontSize: 17,
          backgroundColor: t.bg,
        }}
      />
    </View>
  );
}
export function Choices<T extends string>({
  items,
  more,
  value,
  change,
}: {
  more?: () => void;
  items: readonly T[];
  value: string;
  change: (v: T) => void;
}) {
  const t = useTheme();
  return (
    <Row style={{ flexWrap: "wrap", gap: 7 }}>
      {items.map((x) => (
        <Pressable
          key={x}
          accessibilityRole="button"
          accessibilityState={{ selected: value === x }}
          onPress={() => {
            play("button");
            change(x);
          }}
          style={{
            maxWidth: "100%",
            paddingHorizontal: 13,
            minHeight: 44,
            justifyContent: "center",
            borderRadius: 16,
            backgroundColor: x === value ? "#6C5CE7" : t.tint,
          }}
        >
          <Txt size={14} bold color={x === value ? "white" : t.primary}>
            {x}
          </Txt>
        </Pressable>
      ))}
      {more && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="More categories"
          style={{
            minHeight: 44,
            justifyContent: "center",
            paddingHorizontal: 12,
          }}
          onPress={more}
        >
          <Txt bold color={t.primary}>
            More…
          </Txt>
        </Pressable>
      )}
    </Row>
  );
}
export function Toggle({
  label,
  value,
  change,
}: {
  label: string;
  value: boolean;
  change: (v: boolean) => void;
}) {
  return (
    <Row>
      <Txt style={{ flex: 1 }}>{label}</Txt>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={change}
        trackColor={{ true: "#6C5CE7" }}
      />
    </Row>
  );
}
export function Progress({
  percent,
  color,
  track,
}: {
  track?: string;
  percent: number;
  color?: string;
}) {
  const t = useTheme(),
    reduced = appearance((s) => s.reduced);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ text: percent + "%" }}
      style={{
        height: 10,
        backgroundColor: track ?? t.line,
        borderRadius: 9,
        overflow: "hidden",
      }}
    >
      <Animated.View
        layout={reduced ? undefined : LinearTransition.duration(450)}
        style={{
          height: 10,
          width: `${Math.max(0, Math.min(100, percent))}%`,
          borderRadius: 9,
          backgroundColor: color ?? t.primary,
        }}
      />
    </View>
  );
}
