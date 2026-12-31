import type { AlertButton } from "react-native";
// React Native Web does not implement Alert.alert. Keep destructive actions opt-in.
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const description = [title, message].filter(Boolean).join("\n\n");
    if (!buttons?.length) {
      window.alert(description);
      return;
    }
    const action = buttons.find((b) => b.style === "destructive");
    if (action && window.confirm(description)) action.onPress?.();
    else buttons.find((b) => b.text === "Cancel")?.onPress?.();
  },
};
