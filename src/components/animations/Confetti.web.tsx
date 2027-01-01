import { useEffect, useRef } from "react";
import animation from "../../../assets/animations/confetti.json";
// Reuse our confetti particles without loading a remote Lottie WASM runtime.
export function Confetti() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const parts = Array.from(root.current?.children ?? []);
    const anims = parts.map((part, i) => {
      const [x, y] = animation.layers[i].ks.p.k[0].e ?? [170, 90];
      return part.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          {
            transform: `translate(${x - 170}px,${y - 90}px) rotate(420deg)`,
            opacity: 0,
          },
        ],
        { duration: 1200, fill: "both", easing: "ease-out" },
      );
    });
    return () => anims.forEach((a) => a.cancel());
  }, []);
  return (
    <div
      ref={root}
      aria-hidden
      style={{ position: "absolute", width: "100%", pointerEvents: "none" }}
    >
      {animation.layers.map(({ ind }) => (
        <i
          key={ind}
          style={{
            position: "absolute",
            left: "50%",
            top: 75,
            width: 6,
            height: 13,
            borderRadius: 3,
            backgroundColor: ["#805cff", "#ff9926", "#00d9a6"][ind % 3],
          }}
        />
      ))}
    </div>
  );
}
