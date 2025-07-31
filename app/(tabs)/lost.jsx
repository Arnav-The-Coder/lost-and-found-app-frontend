import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ContactAdminModal from "../../components/ContactAdminModal";
import Loader from "../../components/Loader";
import LostItemCard from "../../components/LostItemCard";
import SafeScreen from "../../components/SafeScreen";
import SearchBar from "../../components/SearchBar";
import { API_URL } from "../../constants/api";
import useDebouncedValue from "../../hooks/useDebouncedValue";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Lost() {
  const [lostItems, setLostItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  useEffect(() => {
    fetchLostItems();
  }, []);

  const fetchLostItems = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);

      const response = await fetch(
        `${API_URL}/api/lost?page=${pageNum}&limit=5`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch lost items");
      }

      /*
        If it's a refresh or first page, use only the new data items.
        Otherwise, merge old and new lostItems, then:
          1. Extract all _id values.
          2. Remove duplicates using Set.
          3. For each unique ID, find and return the first matching lostItem object.
        This ensures no duplicate items appear when paginating.
      */
      const uniqueLostItems =
        refresh || pageNum == 1
          ? data.items
          : Array.from(
              new Set(
                [...lostItems, ...data.items].map((lostItem) => lostItem._id)
              )
            ).map((id) =>
              [...lostItems, ...data.items].find(
                (lostItem) => lostItem._id === id
              )
            );

      setLostItems(uniqueLostItems);

      setHasMore(pageNum < data.totalPages);
      setPage(pageNum);
    } catch (error) {
      console.log("Error fetching lost items", error);
    } finally {
      if (refresh) {
        await sleep(800);
        setRefreshing(false);
      } else setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore && !refreshing) {
      fetchLostItems(page + 1);
    }
  };

  const filteredLostItems = lostItems.filter((item) =>
    [
      item.object,
      item.description,
      item.user?.location,
      item.user?.city,
      item.user?.state,
    ].some((field) =>
      field?.toLowerCase().includes(debouncedSearch.toLowerCase())
    )
  );

  const renderItem = ({ item }) => <LostItemCard item={item} />;

  if (loading) return <Loader />;

  return (
    <SafeScreen>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
      <View className="flex-1 relative bg-[#F9FAFB] px-6 pt-6">
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
          className="
              absolute
              bottom-8 right-6
              bg-blue-600
              rounded-full
              w-16 h-16
              items-center justify-center
              z-50
            "
          style={styles.fabShadow}
        >
          <Ionicons name="chatbubbles-outline" size={28} color="#fff" />
        </TouchableOpacity>

        <FlatList
          data={filteredLostItems}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                fetchLostItems(1, true); // Get the latest results and refresh.
              }}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListHeaderComponent={
            <View className="mb-4 px-4 pt-2 items-center">
              <Image
                source={require("../../assets/images/login-page-illustration.png")}
                className="w-full h-48 -mb-10 -mt-10 pb-0 mx-auto"
                resizeMode="cover"
              />
              <Text className="text-base text-gray-500 mt-2 text-center pb-4">
                Discover items reported as found.
              </Text>
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
              <Text className="text-sm text-gray-500 mt-1 text-center">
                {filteredLostItems.length} result
                {filteredLostItems.length === 1 ? "" : "s"} found
              </Text>
            </View>
          }
          ListFooterComponent={
            hasMore && lostItems.length > 0 ? (
              <View className="py-8 items-center justify-center">
                <ActivityIndicator size="large" color="#4B5563" />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View className="flex-grow justify-center items-center bg-transparent px-8">
              <Ionicons name="search-outline" size={100} color="#9CA3AF" />
              <Text className="text-3xl font-extrabold text-gray-700 mt-10 text-center">
                Nothing found here... yet!
              </Text>

              <Text className="text-base text-gray-500 mt-4 text-center leading-7 max-w-sm">
                Try a different keyword, check your spelling, or add new items
                to see them here.
              </Text>
            </View>
          }
        />
        <ContactAdminModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
        />
      </View>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  fabShadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
});
