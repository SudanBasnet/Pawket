import type { PropsWithChildren } from "react";
import { useWindowDimensions } from "react-native";
import { Mascot } from "@/components/cat/Mascot";
import { fonts, useTheme } from "@/theme";
import { Txt } from "./ui";

function WelcomeArt() {
  return (
    <div
      style={{
        position: "relative",
        isolation: "isolate",
        background: "linear-gradient(150deg,#6549db,#9479fb 68%,#b099fe)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
      }}
    >
      <svg
        aria-hidden
        viewBox="0 0 420 740"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          inset: 0,
          zIndex: -1,
        }}
      >
        <circle cx="210" cy="411" r="248" fill="#fff" opacity=".045" />
        <circle cx="210" cy="411" r="178" fill="#fff" opacity=".07" />
        <path d="M-20 490Q50 438 188 523T440 471V760H-20Z" fill="#c6b9ff" />
        <path d="M-20 574Q115 439 276 486T440 535V760H-20Z" fill="#e5ddff" />
        <path d="M-20 600Q125 545 269 576T440 552V760H-20Z" fill="#f2edff" />
        <ellipse
          cx="210"
          cy="505"
          rx="116"
          ry="14"
          fill="#a395e2"
          opacity=".48"
        />
        {[
          [60, 252, 1],
          [349, 343, 0.85],
          [313, 472, 0.6],
          [82, 410, 0.5],
          [342, 97, 0.6],
          [58, 136, 0.45],
          [275, 256, 0.7],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M0 -16 Q2 -2 13 0 Q2 2 0 16 Q-2 2 -13 0 Q-2 -2 0 -16"
            fill="#fff6b7"
          />
        ))}
        {[
          [343, 228, 18],
          [65, 338, -18],
        ].map(([x, y, angle]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <circle cy="4" r="23" fill="#d88638" />
            <circle r="23" fill="#ffdc78" />
            <circle r="17" fill="#ffbb4f" />
            <text
              fontFamily={fonts.heavy}
              textAnchor="middle"
              y="9"
              fontSize="25"
              fill="#fff6c8"
            >
              $
            </text>
          </g>
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          top: "12%",
          display: "grid",
          textAlign: "center",
        }}
      >
        <Txt size={56} color="white">
          Pawket
        </Txt>
        <Txt size={21} bold color="#fff9eb">
          Your wallet has feelings.
        </Txt>
      </div>
      <div
        style={{
          position: "absolute",
          top: "54%",
          transform: "translateY(-50%)",
        }}
      >
        <Mascot size={232} />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: "8%",
          textAlign: "center",
          maxWidth: 270,
        }}
      >
        <Txt size={18} color="#473282" bold>
          Every little bit counts.
        </Txt>
        <br />
        <Txt size={16} color="#574983">
          Even the coins under the couch.
        </Txt>
      </div>
    </div>
  );
}
export function WalletFrame({
  children,
  intro,
}: PropsWithChildren<{ intro: boolean }>) {
  const t = useTheme(),
    { width, height } = useWindowDimensions();
  const framed = width >= 600 && height >= 590,
    wide = intro && width >= 930 && height >= 720;
  return (
    <div
      style={{
        display: "flex",
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        minWidth: 0,
        background: t.dark
          ? "radial-gradient(ellipse at top,#32295a,#11121e)"
          : "radial-gradient(ellipse at 85% 10%,#ffe9db,transparent 46%),radial-gradient(ellipse at 15% 90%,#dcd4ff,transparent 48%),#f1eeff",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: wide ? "42% minmax(0,1fr)" : "minmax(0,1fr)",
          gridTemplateRows: "minmax(0,1fr)",
          maxHeight: framed ? (wide ? 729 : 940) : undefined,
          height: framed ? "calc(100% - 40px)" : "100%",
          width: wide ? "min(1000px,94%)" : framed ? 472 : "100%",
          borderRadius: framed ? 32 : 0,
          boxShadow: framed
            ? "0 24px 80px #36246e25, 0 3px 8px #271a4e0a"
            : undefined,
          background: t.bg,
          overflow: "hidden",
        }}
      >
        {wide && <WelcomeArt />}
        <div
          key="wallet"
          style={{
            display: "flex",
            flexDirection: "column",
            position: "relative",
            minWidth: 0,
            minHeight: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
