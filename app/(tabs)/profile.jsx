import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Loader from "../../components/Loader";
import LogoutButton from "../../components/LogoutButton";

// ...existing code...
import ProfileHeader from "../../components/ProfileHeader";
import SafeScreen from "../../components/SafeScreen";
import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/AuthContext";
import { sleep } from "./lost";

export default function Profile() {
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [lostItems, setLostItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteLostItemId, setDeleteLostItemId] = useState(null);
  const { token, isAuthenticated, userRole, logout } = useAuth();

  const handleDeleteAccount = async () => {
    try {
      setIsDeletingAccount(true);
      const response = await fetch(`${API_URL}/api/user/delete`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete account");
      }
      Alert.alert("Account Deleted", "Your account has been deleted.", [
        {
          text: "OK",
          onPress: () => {
            logout();
            router.replace("/(auth)/login");
          },
        },
      ]);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to delete account");
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const confirmDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to delete your account? This will permanently delete your account and all your reported lost items.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: handleDeleteAccount,
        },
      ]
    );
  };

  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && userRole !== "admin") {
      fetchData();
    } else {
      setIsLoading(false); // For admin, no need to fetch.
    }
  }, [isAuthenticated, token, userRole]);

  if (!isAuthenticated) {
    return <Redirect href={`/(auth)/login`} />;
  }

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const response = await fetch(`${API_URL}/api/lost/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to fetch the user's found items"
        );
      }

      setLostItems(data);
    } catch (error) {
      console.error("Error fetching data:", error);
      Alert.alert(
        "Error",
        "Failed to load profile data. Pull down to refresh."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLostItem = async (lostItemId) => {
    try {
      setDeleteLostItemId(lostItemId);

      const response = await fetch(`${API_URL}/api/lost/${lostItemId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete lost item");
      }

      setLostItems(lostItems.filter((lostItem) => lostItem._id !== lostItemId));
      Alert.alert("Success", "Lost item deleted successfully");
    } catch (error) {
      console.error("Error", error);
      Alert.alert("Error", error.message || "Failed to delete lost item");
    } finally {
      setDeleteLostItemId(null);
    }
  };

  const confirmDelete = (lostItemId) => {
    Alert.alert(
      "Delete lost item",
      "Are you sure you want to delete this lost item?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => handleDeleteLostItem(lostItemId),
        },
      ]
    );
  };

  const renderLostItem = ({ item }) => (
    <View
      style={[styles.lostItemCard]}
      className="flex-row bg-white rounded-xl border border-gray-200 overflow-hidden mb-4 mx-4"
    >
      <Image
        source={{ uri: item.image }}
        className="w-24 h-24 rounded-xl m-2 p-2"
        resizeMethod="cover"
      />

      <View className="flex-1 p-4 justify-between">
        <Text className="text-base font-semibold text-gray-800 mb-0">
          {item.object}
        </Text>
        <Text className="text-sm text-gray-600 mb-0" numberOfLines={2}>
          {item.description}
        </Text>
        <Text className="text-xs text-gray-500">
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <TouchableOpacity
        onPress={() => confirmDelete(item._id)}
        className="p-3 justify-start"
      >
        {deleteLostItemId === item._id ? (
          <ActivityIndicator size="small" />
        ) : (
          <Ionicons name="trash-outline" size={20} color="#dc2626" />
        )}
      </TouchableOpacity>
    </View>
  );

  const handleClearAsyncStorage = async () => {
    try {
      await AsyncStorage.clear();
      Alert.alert("Success", "AsyncStorage cleared!");
    } catch (error) {
      Alert.alert("Error", "Failed to clear AsyncStorage.");
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await sleep(500);
    await fetchData();
    setRefreshing(false);
  };

  if (isLoading && !refreshing) return <Loader />;

  return (
    <SafeScreen>
      <View className="flex-1 bg-[#F9FAFB]">
        <ProfileHeader />
        <LogoutButton />
        {/* Delete Account Button for non-admin users */}
        {userRole !== "admin" && (
          <TouchableOpacity
            onPress={confirmDeleteAccount}
            disabled={isDeletingAccount}
            style={[
              styles.deleteButton,
              styles.shadow,
              { opacity: isDeletingAccount ? 0.6 : 1 },
            ]}
            className="flex-row items-center justify-center bg-red-600 py-4 rounded-xl mx-6 mt-4"
            accessibilityLabel="Delete Account"
            accessibilityRole="button"
          >
            {isDeletingAccount ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="white"
                  className="mr-2"
                />
                <Text className="text-white text-base font-semibold">
                  Delete Account
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
        {userRole === "admin" && (
          <>
            <TouchableOpacity
              onPress={() => router.push("/admin")}
              style={[styles.adminButton, styles.shadow]}
              className="flex-row items-center justify-center bg-indigo-600 py-4 rounded-xl mx-6"
            >
              <Ionicons
                name="settings-outline"
                size={20}
                color="white"
                className="mr-2"
              />
              <Text className="text-white text-base font-semibold">
                Admin Dashboard
              </Text>
            </TouchableOpacity>

            {/* ADMIN MESSAGE */}
            <View className="flex-1 justify-center items-center px-6 -mt-12">
              <Ionicons
                name="shield-checkmark-outline"
                size={80}
                color="#4B5563"
              />
              <Text className="text-xl font-semibold text-gray-800 mt-6 text-center">
                You're the admin!
              </Text>
              <Text className="text-base text-gray-600 mt-2 text-center max-w-xs">
                You don&apos;t have any lost items posted here to manage.
              </Text>
            </View>
          </>
        )}

        {userRole !== "admin" && (
          <>
            {/* YOUR FOUND ITEMS Header */}
            <View className="flex-row items-center justify-between px-6 mb-4">
              <Text className="text-xl font-bold text-gray-900">
                Your Found Items 🔎
              </Text>
              <Text className="text-sm text-gray-500">
                {lostItems.length}{" "}
                {lostItems.length === 1 ? "Item Posted" : "Items Posted"}
              </Text>
            </View>

            {/* YOUR FOUND ITEMS List */}
            <FlatList
              data={lostItems}
              renderItem={renderLostItem}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={handleRefresh}
                />
              }
              ListEmptyComponent={
                <View className="flex-1 justify-center items-center bg-transparent rounded-2xl">
                  <Ionicons name="search-outline" size={100} color="#9CA3AF" />
                  <Text className="text-2xl font-extrabold text-gray-700 mt-5 text-center">
                    Nothing found here... yet!
                  </Text>
                  <Text className="text-base text-gray-500 mt-3 text-center leading-6">
                    Looks like you haven't reported any lost items. Start by
                    adding your first one!
                  </Text>
                  <TouchableOpacity
                    onPress={() => router.push("/found")}
                    activeOpacity={0.7}
                    className="mt-8 bg-indigo-600 px-8 py-4 rounded-full"
                  >
                    <Text className="text-white text-base font-semibold text-center">
                      Report Your First Lost Item
                    </Text>
                  </TouchableOpacity>
                </View>
              }
            />
          </>
        )}
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android elevation value 2.
      },
    }),
  },
  lostItemCard: {
    backgroundColor: "white",
    borderRadius: 16,
    overflow: "hidden",
    marginVertical: 6,
    marginHorizontal: 16,
    borderColor: "#e5e7eb", // Tailwind gray-200.
    borderWidth: 1,
    flexDirection: "row",
    shadowColor: "#000",
    // Shadow styles will be overridden by styles.shadow to prevent Android warning.
  },
  adminButton: {
    backgroundColor: "#4f46e5", // Tailwind indigo-600.
    borderRadius: 16,
    paddingVertical: 16,
    marginHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButton: {
    backgroundColor: "#dc2626", // Tailwind red-600
    borderRadius: 12,
    paddingVertical: 16,
    marginHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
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
