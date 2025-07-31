import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import Loader from "../../components/Loader";
import { API_URL } from "../../constants/api";
import { useAuth } from "../../context/AuthContext";

// This component provides tabs to switch user status views.
const StatusTabs = ({ currentStatus, setCurrentStatus }) => {
  const statuses = ["pending", "approved", "rejected"];

  return (
    <View className="flex-row justify-around bg-gray-200 py-2">
      {statuses.map((status) => (
        <TouchableOpacity
          key={status}
          className={`px-4 py-2 rounded ${
            currentStatus === status ? "bg-blue-600" : "bg-gray-300"
          }`}
          onPress={() => setCurrentStatus(status)}
        >
          <Text
            className={`font-semibold ${
              currentStatus === status ? "text-white" : "text-gray-700"
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const PAGE_SIZE = 10; // Number of users to fetch per page.

const AdminDashboard = () => {
  const { token, userRole } = useAuth();
  const router = useRouter();

  // Current user list state.
  const [users, setUsers] = useState([]);
  // Loading state for initial load and pagination.
  const [loading, setLoading] = useState(false);
  // Refreshing state.
  const [refreshing, setRefreshing] = useState(false);
  // Current page for pagination.
  const [page, setPage] = useState(1);
  // Track if there’s more data to load from backend.
  const [hasMore, setHasMore] = useState(true);

  // Currently selected status tab.
  const [currentStatus, setCurrentStatus] = useState("pending");

  // Fetch users based on current status and page for pagination.
  const fetchUsers = async (status, pageNumber, isRefresh = false) => {
    try {
      if (loading) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const queryParams = new URLSearchParams({
        status,
        page: pageNumber.toString(),
        limit: PAGE_SIZE.toString(),
      });

      const response = await fetch(
        `${API_URL}/api/admin/users?${queryParams.toString()}`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch users.");

      const data = await response.json();

      // Defensive: support backend returning an array or an object with 'users' key.
      const usersData = Array.isArray(data) ? data : data.users || [];

      // For first page, replace users, else append.
      if (pageNumber === 1) {
        setUsers(usersData);
      } else {
        setUsers((prevUsers) => [...prevUsers, ...usersData]);
      }

      setHasMore(usersData.length === PAGE_SIZE);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Could not fetch users.",
        position: "top",
      });
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  };

  // Effect: Refetch users when the selected tab (status) changes.
  useEffect(() => {
    if (userRole !== "admin") {
      router.replace("/"); // Redirect if not admin.
    } else {
      setPage(1); // Reset page number when tab changes.
      fetchUsers(currentStatus, 1); // Fetch first page of new status.
    }
  }, [currentStatus, userRole]); // Re-run when tab or role changes.

  // Load more users when scrolling reaches near bottom.
  const loadMoreUsers = () => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      fetchUsers(currentStatus, nextPage);
      setPage(nextPage);
    }
  };

  // Update user status (approve/reject).
  const updateStatus = async (userId, action) => {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/${action}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) throw new Error("Failed to update status.");

      Toast.show({
        type: "success",
        text1: `User ${action}d successfully!`,
        position: "top",
      });

      // After updating status, reset to page 1 and refresh data to reflect changes.
      setPage(1);
      fetchUsers(currentStatus, 1);
    } catch {
      Toast.show({
        type: "error",
        text1: "Failed to update user",
        position: "top",
      });
    }
  };

  // Delete confirmation prompt for better UX.
  const confirmDelete = (userId) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this user?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteUser(userId),
        },
      ]
    );
  };

  // Delete user by ID.
  const deleteUser = async (userId) => {
    try {
      const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Failed to delete user.");

      Toast.show({
        type: "success",
        text1: "Deleted user successfully!",
        position: "top",
      });

      // After deletion, reset page and refresh user list.
      setPage(1);
      fetchUsers(currentStatus, 1);
    } catch {
      Toast.show({
        type: "error",
        text1: "Failed to delete user",
        position: "top",
      });
    }
  };

  // Add refresh handler.
  const onRefresh = () => {
    setPage(1);
    fetchUsers(currentStatus, 1, true);
  };

  // Show loading indicator while first page is loading.
  if (loading && page === 1) {
    return <Loader />;
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "white",
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
      }}
      edges={["top", "left", "right"]}
    >
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      {/* Always show the status tabs */}
      <StatusTabs
        currentStatus={currentStatus}
        setCurrentStatus={setCurrentStatus}
      />

      {/* Make sure FlatList is scrollable and flexible */}
      <View style={{ flex: 1 }}>
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{
            paddingBottom: 20,
            flexGrow: 1,
          }}
          onEndReached={loadMoreUsers}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            !loading ? (
              <View className="flex-1 justify-center items-center mt-10">
                <Text className="text-lg text-gray-500">
                  No {currentStatus} users found.
                </Text>
                {currentStatus === "pending" && (
                  <Text className="text-md text-gray-400 mt-2">
                    New users will appear here for approval.
                  </Text>
                )}
              </View>
            ) : null
          }
          ListFooterComponent={
            loading && page > 1 ? (
              <View style={{ padding: 16 }}>
                <ActivityIndicator size="large" />
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <View
              style={styles.userCard}
              className="p-4 m-3 bg-gray-100 rounded-lg"
            >
              <Text className="text-lg font-semibold mb-1">
                Email: {item.email}
              </Text>
              <Text className="text-gray-700 mb-1">
                Location: {item.location}
              </Text>
              <Text className="text-gray-600 mb-3">
                Status:{" "}
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </Text>
              <View className="flex-row justify-between">
                {item.status === "pending" && (
                  <>
                    <Button
                      title="✅ Approve"
                      onPress={() => updateStatus(item._id, "approve")}
                    />
                    <Button
                      title="❌ Reject"
                      color="orange"
                      onPress={() => updateStatus(item._id, "reject")}
                    />
                  </>
                )}
                <Button
                  title="🗑 Delete"
                  color="red"
                  onPress={() => confirmDelete(item._id)}
                />
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  userCard: {
    backgroundColor: "#F3F4F6", // Tailwind gray-100.
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android shadow elevation 2.
      },
    }),
  },
});

export default AdminDashboard;
