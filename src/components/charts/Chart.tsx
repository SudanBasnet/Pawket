import { useState } from "react";
import { Pressable, View } from "react-native";
import Svg, { Circle, Polyline, Rect } from "react-native-svg";
import { Card, Hint, Row, Txt } from "@/components/common/ui";
import { useTheme } from "@/theme";
const palette = [
  "#8570F5",
  "#10B995",
  "#F59C55",
  "#F06A98",
  "#549FF8",
  "#B770CB",
  "#DFB343",
];
export function Chart({
  data,
  kind,
  title,
  format,
}: {
  data: { name: string; value: number }[];
  kind: "ring" | "bars" | "line";
  title: string;
  format: (n: number) => string;
}) {
  const t = useTheme(),
    [point, pick] = useState(-1);
  const ring = kind === "ring",
    i = point >= 0 && point < data.length ? point : ring ? 0 : data.length - 1;
  const values = data.map((d) => d.value),
    sum = values.reduce((a, b) => a + b, 0),
    min = Math.min(...values, 0),
    max = Math.max(...values, 0),
    range = max - min || 1;
  const step = 300 / data.length,
    x = (j: number) => (j + 0.5) * step,
    y = (j: number) => 130 - (110 * (values[j] - min)) / range;
  if (!data.length) return null;
  const label = data[i].name + " · " + format(data[i].value);
  return (
    <Card>
      <Txt size={19} bold>
        {title}
      </Txt>
      <View
        accessible={!ring}
        accessibilityRole="adjustable"
        accessibilityLabel={title}
        accessibilityValue={{ text: label }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) =>
          pick(
            Math.max(
              0,
              Math.min(
                data.length - 1,
                i + (nativeEvent.actionName === "increment" ? 1 : -1),
              ),
            ),
          )
        }
      >
        <Svg viewBox="0 0 300 150" width="100%" height={170}>
          {ring ? (
            data.map((d, j) => (
              <Circle
                key={d.name}
                cx="150"
                cy="75"
                r="56"
                stroke={palette[j % palette.length]}
                fill="none"
                strokeWidth={i === j ? 24 : 17}
                strokeDasharray={[(352 * d.value) / sum, 352]}
                rotation={
                  -90 +
                  (360 * values.slice(0, j).reduce((a, b) => a + b, 0)) / sum
                }
                origin="150,75"
                onPress={() => pick(j)}
              />
            ))
          ) : (
            <>
              {kind === "line" && (
                <Polyline
                  points={data.map((_, j) => x(j) + "," + y(j)).join(" ")}
                  stroke={t.primary}
                  strokeWidth={3}
                  fill="none"
                />
              )}
              {data.map((d, j) =>
                kind === "line" ? (
                  <Circle
                    key={j}
                    cx={x(j)}
                    cy={y(j)}
                    r={i === j ? 7 : 4}
                    fill={i === j ? t.green : t.primary}
                  />
                ) : (
                  <Rect
                    key={j}
                    x={j * step + 3}
                    y={y(j)}
                    height={Math.max(2, 130 - y(j))}
                    width={step - 6}
                    rx={5}
                    fill={i === j ? t.primary : t.tint}
                  />
                ),
              )}
              {data.map((d, j) => (
                <Rect
                  key={d.name}
                  x={step * j}
                  width={step}
                  height={150}
                  fill="transparent"
                  onPress={() => pick(j)}
                />
              ))}
            </>
          )}
        </Svg>
      </View>
      <Txt accessibilityLiveRegion="polite" bold color={t.primary}>
        {label}
      </Txt>
      {ring ? (
        data.map((d, j) => (
          <Pressable
            key={d.name}
            accessibilityRole="button"
            onPress={() => pick(j)}
          >
            <Row style={{ minHeight: 44 }}>
              <View
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: palette[j % palette.length],
                }}
              />
              <Txt style={{ flex: 1 }}>{d.name}</Txt>
              <Txt bold>{format(d.value)}</Txt>
            </Row>
          </Pressable>
        ))
      ) : (
        <Row style={{ justifyContent: "space-between" }}>
          <Hint>{data[0].name}</Hint>
          <Hint>{data[data.length - 1].name}</Hint>
        </Row>
      )}
    </Card>
  );
}
