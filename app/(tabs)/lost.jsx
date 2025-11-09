import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  RefreshControl,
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
  const [selectedLocation, setSelectedLocation] = useState("all");

  // Derive unique locations from lostItems.
  const locations = Array.from(
    new Set(
      lostItems
        .map(
          (item) => item.user?.location || item.user?.city || item.user?.state
        )
        .filter(Boolean) // Remove null/undefined.
    )
  );

  const debouncedSearch = useDebouncedValue(searchQuery, 300);

  useEffect(() => {
    fetchLostItems();
  }, []);

  const fetchLostItems = async (pageNum = 1, refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else if (pageNum === 1) setLoading(true);

      const response = await fetch(
        `${API_URL}/api/lost?page=${pageNum}&limit=20`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch lost items");
      }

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

  const filteredLostItems = lostItems.filter((item) => {
    const matchesSearch = [
      item.object,
      item.description,
      item.user?.location,
      item.user?.city,
      item.user?.state,
    ].some((field) =>
      field?.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    const matchesLocation =
      selectedLocation === "all" ||
      item.user?.location === selectedLocation ||
      item.user?.city === selectedLocation ||
      item.user?.state === selectedLocation;

    return matchesSearch && matchesLocation;
  });

  const renderItem = ({ item }) => <LostItemCard item={item} />;

  if (loading) return <Loader />;

  return (
    <SafeScreen>
      <View className="flex-1 relative bg-[#F9FAFB] px-6 pt-6">
        {/* Floating Contact Admin FAB */}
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
                fetchLostItems(1, true);
              }}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListHeaderComponentStyle={{ zIndex: 1000, elevation: 1000 }}
          ListHeaderComponent={
            <View
              className="mb-4 px-4 pt-2 items-center"
              style={{ zIndex: 1000, elevation: 1000, position: "relative" }}
            >
              <Image
                source={require("../../assets/images/login-page-illustration.png")}
                className="w-full h-48 -mb-10 -mt-10 pb-0 mx-auto"
                resizeMode="cover"
              />
              <Text className="text-base text-gray-500 mt-2 text-center pb-4">
                View found items and collect yours from the Lost & Found area at
                your location.
              </Text>
              <View
                style={{
                  width: "100%",
                  position: "relative",
                  zIndex: 1000,
                  elevation: 1000,
                }}
              >
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  locations={locations}
                  selectedLocation={selectedLocation}
                  onLocationChange={setSelectedLocation}
                />
              </View>
              <Text className="text-sm text-gray-500 mt-3 text-center">
                {filteredLostItems.length} result
                {filteredLostItems.length === 1 ? "" : "s"} found
              </Text>
            </View>
          }
          ListEmptyComponent={
            !loading && (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingHorizontal: 32,
                  paddingVertical: 48,
                }}
              >
                {lostItems.length === 0 ? (
                  <>
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: "#374151", // darker gray for stronger emphasis
                        textAlign: "center",
                        marginBottom: 12,
                      }}
                    >
                      No lost items have been reported yet.
                    </Text>
                    <Text
                      style={{
                        fontSize: 16,
                        color: "#6b7280", // medium gray
                        textAlign: "center",
                        lineHeight: 22,
                      }}
                    >
                      Be the first to report a lost item.
                    </Text>
                  </>
                ) : (
                  <>
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color: "#374151",
                        textAlign: "center",
                        marginBottom: 12,
                      }}
                    >
                      No results found.
                    </Text>
                    <Text
                      style={{
                        fontSize: 16,
                        color: "#6b7280",
                        textAlign: "center",
                        lineHeight: 22,
                        marginBottom: 16,
                      }}
                    >
                      Try adjusting your search or filters.
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        setSearchQuery("");
                        setSelectedLocation("all");
                      }}
                      style={{
                        marginTop: 10,
                        paddingVertical: 12,
                        paddingHorizontal: 24,
                        backgroundColor: "#2563eb",
                        borderRadius: 8,
                      }}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          color: "#fff",
                          fontWeight: "bold",
                        }}
                      >
                        Clear filters
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )
          }
        />

        {/* Contact admin modal */}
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
