import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // Import useSafeAreaInsets.
import { API_URL } from "../../constants/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to request password reset.");
      }

      Alert.alert(
        "Email Sent",
        "Check your email for instructions to reset your password."
      );
      router.back();
    } catch (error) {
      Alert.alert("Error", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Android shadow style for container and button with shadow.
  const androidShadow =
    Platform.OS === "android" ? styles.androidElevation : {};

  return (
    <SafeAreaView
      className="flex-1 bg-gray-50"
      style={{ paddingTop: insets.top }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 justify-center p-6"
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
      >
        <View
          className="bg-white px-6 py-8 rounded-2xl shadow-sm max-w-md self-center w-full"
          style={androidShadow}
        >
          <Text className="text-xl font-bold text-gray-800 text-center mb-4">
            Forgot Password
          </Text>
          <Text className="text-base text-gray-600 text-center mb-6">
            Enter your registered email to receive password reset instructions.
          </Text>
          <TextInput
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            className="border border-gray-300 rounded-md px-4 py-3 mb-6 text-base text-gray-700 leading-[17px]"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            onPress={handleForgotPassword}
            disabled={loading}
            className={`rounded-xl py-3 px-6 shadow-sm ${
              loading ? "bg-blue-400" : "bg-blue-600"
            }`}
            style={androidShadow}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white text-base font-semibold text-center">
                Send Reset Email
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  androidElevation: {
    elevation: 2,
  },
});

export default ForgotPassword;
