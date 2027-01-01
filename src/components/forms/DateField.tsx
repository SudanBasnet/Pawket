import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform } from "react-native";
import { useState } from "react";
import { Button, Row } from "@/components/common/ui";
import { day, localTime } from "@/features/finance";
import { useTheme } from "@/theme";
export function DateField({
  value,
  change,
  time = false,
  label = "Date",
}: {
  value: string;
  change: (v: string) => void;
  time?: boolean;
  label?: string;
}) {
  const t = useTheme(),
    [mode, set] = useState<"date" | "time" | null>(null);
  return (
    <>
      <Row>
        <Button
          flex
          kind="soft"
          label={value.slice(0, 10) || label}
          onPress={() => set("date")}
        />
        {time && (
          <Button
            flex
            kind="soft"
            label={value.slice(11)}
            onPress={() => set("time")}
          />
        )}
      </Row>
      {mode && (
        <DateTimePicker
          mode={mode}
          display={Platform.OS === "ios" ? "spinner" : "default"}
          themeVariant={t.dark ? "dark" : "light"}
          value={value ? new Date(time ? value : value + "T12:00") : new Date()}
          onDismiss={() => set(null)}
          onValueChange={(_, d) => {
            change(time ? localTime(d) : day(d));
            if (Platform.OS !== "ios") set(null);
          }}
        />
      )}
      {mode && Platform.OS === "ios" && (
        <Button
          label="Done"
          onPress={() => {
            if (!value) change(day());
            set(null);
          }}
        />
      )}
    </>
  );
}
