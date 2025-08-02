import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StatusBar } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
      <Tabs
        initialRouteName="lost"
        screenOptions={{
          headerShown: false, // Hides the header for all screens in this tab navigator.
          tabBarActiveTintColor: "#3498db", // A nice blue for active tabs.
          tabBarInactiveTintColor: "#8e8e93", // A subtle grey for inactive tabs.
          tabBarStyle: {
            backgroundColor: "#ffffff", // White background for the tab bar.
            borderTopWidth: 1, // Add a subtle border at the top.
            borderTopColor: "#e0e0e0", // Light grey border color.
            height: insets.bottom > 0 ? insets.bottom + 55 : 67, // Adjust tab bar height if needed.
            paddingTop: 5, // Add some padding to the top.
          },
          tabBarLabelStyle: {
            fontSize: 12, // Adjust font size of the tab labels.
            fontWeight: "600", // Make labels a bit bolder.
          },
        }}
      >
        <Tabs.Screen
          name="lost"
          options={{
            title: "Found",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="magnify"
                color={color}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="found"
          options={{
            title: "Upload",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="cloud-upload-outline"
                color={color}
                size={size}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="person-circle-outline"
                color={color}
                size={size}
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}
