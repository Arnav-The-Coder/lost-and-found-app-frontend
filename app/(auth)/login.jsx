import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  KeyboardAwareScrollView,
  KeyboardToolbar,
} from "react-native-keyboard-controller";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Use the login function and isLoadingAuth state directly from AuthContext.
  const { login, isLoadingAuth } = useAuth();
  const router = useRouter(); // Still need useRouter for navigation to signup.

  console.log("Login screen mounted");

  const handleLogin = async () => {
    const result = await login(email, password);
    if (!result.success) {
      Alert.alert("Error", result.error);
    } else {
      router.replace("/profile");
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      edges={["top"]}
    >
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <KeyboardAwareScrollView
        bottomOffset={62}
        style={{ flex: 1, marginBottom: 62 }}
      >
        <View
          className="flex-1 bg-[#F9FAFB] px-6 justify-center items-center"
          style={styles.container}
        >
          {/* ILLUSTRATION */}
          <Image
            source={require("../../assets/images/login-page-illustration.png")}
            className="w-full h-48 -mb-4 pb-0 mx-auto"
            resizeMode="cover"
          />

          {/* FORM CARD */}
          <View style={styles.formCard}>
            {/* EMAIL */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Email
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2">
                <Ionicons name="mail-outline" size={20} color="#4B5563" />
                <TextInput
                  className="flex-1 ml-2 text-gray-800 text-base leading-[16px]"
                  placeholder="Enter your email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {/* PASSWORD */}
            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Password
              </Text>
              <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 mb-10">
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color="#4B5563"
                />
                <TextInput
                  className="flex-1 ml-2 text-gray-800 text-base leading-[16px]"
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholderTextColor="#9CA3AF"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="ml-2"
                >
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color="#4B5563"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* LOGIN BUTTON */}
            <TouchableOpacity
              onPress={handleLogin}
              style={[
                styles.loginButton,
                isLoadingAuth && styles.loginButtonDisabled,
              ]}
              disabled={isLoadingAuth} // Use isLoadingAuth from AuthContext.
            >
              {isLoadingAuth ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white text-base font-semibold">
                  Login
                </Text>
              )}
            </TouchableOpacity>

            {/* FORGOT PASSWORD BUTTON */}
            <TouchableOpacity
              onPress={() => router.push("/forgot-password")}
              className="mt-2 self-center"
            >
              <Text className="text-blue-500 font-semibold">
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* FOOTER */}
            <View className="flex-row items-center justify-center mt-6">
              <Text className="text-sm text-gray-500">
                Don't have an account?
              </Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/signup",
                  })
                }
              >
                <Text className="text-sm font-semibold text-blue-600 ml-1">
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
      <KeyboardToolbar />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2, // Android uses elevation 2.
      },
    }),
  },
  formCard: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e7eb", // Tailwind gray-200
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 400,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: {
        elevation: 2, // Android shadow.
      },
    }),
  },
  loginButton: {
    backgroundColor: "#2563EB", // Tailwind blue-600
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 2, // Android shadow.
      },
    }),
  },
  loginButtonDisabled: {
    backgroundColor: "#60A5FA", // Tailwind blue-400
  },
});

export default Login;
