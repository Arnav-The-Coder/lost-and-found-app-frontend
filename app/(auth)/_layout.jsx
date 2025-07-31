import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { TouchableOpacity } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";

function CustomBackButton() {
  const router = useRouter();
  return (
    <TouchableOpacity
      style={{ marginLeft: 16 }}
      onPress={() => {
        router.replace("/(tabs)/lost");
      }}
    >
      <Ionicons name="arrow-back" size={24} color="#111" />
    </TouchableOpacity>
  );
}

const AuthLayout = () => {
  return (
    <KeyboardProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="login"
          options={{
            headerShown: true, // Show header ONLY on login.
            headerTitle: "Login",
            headerBackTitleVisible: false, // No "Back" text on iOS.
            headerTitleAlign: "center",
            headerLeft: () => <CustomBackButton />,
          }}
        />
        <Stack.Screen
          name="signup"
          options={{
            headerShown: true, // Show header ONLY on signup.
            headerTitle: "Signup",
            headerBackTitleVisible: false, // No "Back" text on iOS.
            headerTitleAlign: "center",
            headerLeft: () => <CustomBackButton />,
          }}
        />
      </Stack>
    </KeyboardProvider>
  );
};

export default AuthLayout;
