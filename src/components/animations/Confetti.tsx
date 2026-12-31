import LottieView from "lottie-react-native";
export function Confetti() {
  return (
    <LottieView
      autoPlay
      loop={false}
      source={require("../../../assets/animations/confetti.json")}
      style={{ position: "absolute", width: "100%", height: 160 }}
    />
  );
}
