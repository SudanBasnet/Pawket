import { Row } from "@/components/common/ui";
import { useTheme, fonts } from "@/theme";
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
  const t = useTheme();
  return (
    <Row>
      <label
        style={{
          display: "grid",
          gap: 6,
          width: "100%",
          color: t.ink,
          fontFamily: fonts.bold,
          fontSize: 14,
        }}
      >
        {time ? "Transaction date and time" : label}
        <input
          type={time ? "datetime-local" : "date"}
          value={value}
          required={time}
          onChange={(e) => {
            const v = e.target.value;
            if (v && e.target.validity.valid && /^\d{4}-/.test(v))
              change(v.slice(0, 16));
            else if (!time && !v) change("");
          }}
          style={{
            boxSizing: "border-box",
            minWidth: 0,
            width: "100%",
            borderRadius: 14,
            padding: 12,
            border: "1px solid " + t.line,
            background: t.bg,
            color: t.ink,
            fontSize: 16,
            fontFamily: fonts.regular,
            colorScheme: t.dark ? "dark" : "light",
          }}
        />
      </label>
    </Row>
  );
}
