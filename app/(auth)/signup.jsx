import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

const Signup = () => {
  const [location, setLocation] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { isLoadingAuth, register } = useAuth(); // Use isLoadingAuth from AuthContext instead of isLoading.
  const [accountPending, setAccountPending] = useState(false);

  const router = useRouter();

  const handleSignUp = async () => {
    const result = await register(email, location, city, state, password);
    if (!result.success) {
      Alert.alert("Error", result.error);
    } else {
      setAccountPending(true);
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
          {accountPending ? (
            // ✅ Account Pending View
            <View
              style={[styles.card, styles.shadow]}
              className="items-center justify-center max-w-md self-center"
            >
              <Text className="text-xl font-bold text-gray-800 text-center mb-4">
                ✅ Account Created
              </Text>

              <Text className="text-base text-gray-600 text-center">
                Your account is pending admin approval. You will be able to log
                in once it's approved.
              </Text>

              <TouchableOpacity
                onPress={() => router.replace("/login")}
                style={[styles.button, styles.shadow]}
                className="bg-blue-600 rounded-xl py-3 px-6 mt-6"
              >
                <Text className="text-white text-base font-semibold text-center">
                  Go to Login
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            // 🔁 Signup Form View
            <View style={[styles.formCard, styles.shadow]}>
              {/* HEADER */}
              <View className="mb-6">
                <Text className="text-2xl font-bold text-gray-800 text-center">
                  Lost & Found
                </Text>
                <Text className="text-sm text-gray-500 text-center mt-1">
                  Track. Report. Find.
                </Text>
              </View>

              {/* FORM FIELDS */}
              <View className="bg-white p-1">
                {/* Location */}
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-gray-700 mb-3">
                    Location
                  </Text>
                  <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 mb-2">
                    <Ionicons
                      name="location-outline"
                      size={20}
                      color="#4B5563"
                    />
                    <TextInput
                      className="flex-1 ml-2 text-gray-800 text-base leading-[17px]"
                      placeholder="Example: Freedom High School"
                      value={location}
                      onChangeText={setLocation}
                      autoCapitalize="none"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 mb-2">
                    <Ionicons
                      name="business-outline"
                      size={20}
                      color="#4B5563"
                    />
                    <TextInput
                      className="flex-1 ml-2 text-gray-800 text-base leading-[17px]"
                      placeholder="Example: Orlando"
                      value={city}
                      onChangeText={setCity}
                      autoCapitalize="words"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2">
                    <Ionicons name="flag-outline" size={20} color="#4B5563" />
                    <TextInput
                      className="flex-1 ml-2 text-gray-800 text-base leading-[17px]"
                      placeholder="Example: Florida"
                      value={state}
                      onChangeText={setState}
                      autoCapitalize="words"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                </View>

                {/* Email */}
                <View className="mb-6">
                  <Text className="text-sm font-semibold text-gray-700 mb-3">
                    Email
                  </Text>
                  <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2">
                    <Ionicons name="mail-outline" size={20} color="#4B5563" />
                    <TextInput
                      className="flex-1 ml-2 text-gray-800 text-base leading-[17px]"
                      placeholder="Enter your email"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                </View>

                {/* Password */}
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
                      className="flex-1 ml-2 text-gray-800 text-base leading-[17px]"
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

                {/* Signup Button */}
                <TouchableOpacity
                  onPress={handleSignUp}
                  style={[
                    styles.button,
                    isLoadingAuth && styles.buttonDisabled,
                  ]}
                  disabled={isLoadingAuth}
                >
                  {isLoadingAuth ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white text-base font-semibold">
                      Signup
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Footer */}
              <View className="flex-row items-center justify-center">
                <Text className="text-sm text-gray-500">
                  Already have an account?{" "}
                </Text>
                <TouchableOpacity onPress={() => router.back()}>
                  <Text className="text-sm font-semibold text-blue-600 ml-1">
                    Login
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </KeyboardAwareScrollView>
      <KeyboardToolbar />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android shadow elevation of 2.
      },
    }),
  },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 24,
    maxWidth: 400,
    width: "100%",
  },
  formCard: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e7eb", // Tailwind gray-200.
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 400,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android shadow elevation of 2.
      },
    }),
  },
  button: {
    backgroundColor: "#2563EB", // Tailwind blue-600.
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
        elevation: 2, // Android shadow elevation of 2.
      },
    }),
  },
  buttonDisabled: {
    backgroundColor: "#60A5FA", // Tailwind blue-400.
  },
});

export default Signup;
