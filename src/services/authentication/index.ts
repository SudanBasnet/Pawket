import * as Auth from "expo-local-authentication";
export async function authenticate(enabling = false) {
  try {
    if (
      enabling &&
      (!(await Auth.hasHardwareAsync()) || !(await Auth.isEnrolledAsync()))
    )
      return false;
    const result = await Auth.authenticateAsync({
      promptMessage: enabling ? "Enable Pawket lock" : "Unlock Pawket",
      biometricsSecurityLevel: "strong",
      disableDeviceFallback: enabling,
    });
    return result.success;
  } catch {
    return false;
  }
}
