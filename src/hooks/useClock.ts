import { useState, useEffect } from "react";
import { AppState } from "react-native";
export function useClock() {
  const [now, set] = useState(() => new Date());
  useEffect(() => {
    const tick = () => set(new Date()),
      timer = setInterval(tick, 60000),
      sub = AppState.addEventListener("change", tick);
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  return now;
}
