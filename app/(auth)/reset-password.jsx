import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { API_URL } from "../../constants/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { token } = useLocalSearchParams(); // Gets query parameters from route/link.
  const insets = useSafeAreaInsets();

  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }
    if (!token) {
      Alert.alert(
        "Error",
        "Reset token missing. Please use the link from your email."
      );
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Reset failed.");

      Alert.alert(
        "Success",
        "Your password has been reset. You can now log in."
      );
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Error", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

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
          style={styles.shadow}
        >
          <Text className="text-xl font-bold text-gray-800 text-center mb-6">
            Reset Password
          </Text>

          <TextInput
            placeholder="New Password"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
            className="border border-gray-300 rounded-md px-4 py-3 mb-4 text-base text-gray-700"
            placeholderTextColor="#9CA3AF"
          />

          <TextInput
            placeholder="Confirm New Password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            className="border border-gray-300 rounded-md px-4 py-3 mb-6 text-base text-gray-700"
            placeholderTextColor="#9CA3AF"
          />

          <TouchableOpacity
            onPress={handleReset}
            disabled={loading}
            className={`rounded-xl py-3 px-6 shadow-sm ${
              loading ? "bg-blue-400" : "bg-blue-600"
            }`}
            style={Platform.OS === "android" ? styles.shadow : undefined}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white text-base font-semibold text-center">
                Reset Password
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android uses elevation 2.
      },
    }),
  },
});

export default ResetPassword;
