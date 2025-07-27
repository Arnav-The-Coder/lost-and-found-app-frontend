import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
  StyleSheet,
} from "react-native";
import React from "react";
import { useAuth } from "../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const LogoutButton = () => {
  const { logout } = useAuth();
  const router = useRouter();

  const confirmLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        onPress: async () => {
          await logout();
          router.replace("/(tabs)/lost");
        },
        style: "destructive",
      },
    ]);
  };

  return (
    <TouchableOpacity
      onPress={confirmLogout}
      className="flex-row items-center justify-center bg-red-500 py-4 rounded-xl mx-6 mt-6 mb-6"
      style={styles.shadow}
    >
      <Ionicons
        name="log-out-outline"
        size={20}
        color="white"
        className="mr-2"
      />
      <Text className="text-white text-base font-semibold">Logout</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 2, // Android shadow as elevation 2.
      },
    }),
  },
});

export default LogoutButton;
