import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// children refers to the content that will be wrapped by SafeScreen.
const SafeScreen = ({ children }) => {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      edges={["top"]}
    >
      <View className="flex-1">{children}</View>
    </SafeAreaView>
  );
};

export default SafeScreen;
