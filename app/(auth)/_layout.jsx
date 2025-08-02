import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { StatusBar, TouchableOpacity } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";

function CustomBackButton({ route }) {
  const router = useRouter();
  return (
    <TouchableOpacity
      style={{ marginLeft: 16 }}
      onPress={() => {
        router.replace(route);
      }}
    >
      <Ionicons name="arrow-back" size={24} color="#111" />
    </TouchableOpacity>
  );
}

const AuthLayout = () => {
  return (
    <KeyboardProvider>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="login"
          options={{
            headerShown: true, // Show header ONLY on login.
            headerTitle: "Login",
            headerBackTitleVisible: false, // No "Back" text on iOS.
            headerTitleAlign: "center",
            headerLeft: () => <CustomBackButton route="/lost" />,
          }}
        />
        <Stack.Screen
          name="signup"
          options={{
            headerShown: true, // Show header ONLY on signup.
            headerTitle: "Signup",
            headerBackTitleVisible: false, // No "Back" text on iOS.
            headerTitleAlign: "center",
            headerLeft: () => <CustomBackButton route="/login" />,
          }}
        />
        <Stack.Screen
          name="forgot-password"
          options={{
            headerShown: true, // Show header ONLY on signup.
            headerTitle: "Forgot Password",
            headerBackTitleVisible: false, // No "Back" text on iOS.
            headerTitleAlign: "center",
            headerLeft: () => <CustomBackButton route="/login" />,
          }}
        />
        <Stack.Screen
          name="reset-password"
          options={{
            headerShown: true, // Show header ONLY on signup.
            headerTitle: "Reset Password",
            headerBackTitleVisible: false, // No "Back" text on iOS.
            headerTitleAlign: "center",
            headerLeft: () => <CustomBackButton route="/login" />,
          }}
        />
      </Stack>
    </KeyboardProvider>
  );
};

export default AuthLayout;
