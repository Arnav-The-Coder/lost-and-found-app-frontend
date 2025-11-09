import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { API_URL } from "../constants/api";
import { formatPublishDate } from "../lib/utils";

export default function LostItemCard({ item }) {
  const [reportLoading, setReportLoading] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);

  const handleReport = () => {
    Alert.alert(
      "Report Lost Item",
      "Are you sure you want to report this image as inappropriate content? The admin will be notified.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Report",
          style: "destructive",
          onPress: async () => {
            setReportLoading(true);
            try {
              const response = await fetch(`${API_URL}/api/lost/report`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lostItemId: item._id }),
              });
              const data = await response.json();
              if (!response.ok)
                throw new Error(data.message || "Failed to report item.");
              Alert.alert(
                "Reported",
                "The admin has been notified about this lost item."
              );
            } catch (err) {
              Alert.alert("Error", err.message);
            } finally {
              setReportLoading(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={[styles.card, styles.shadow]}>
      {/* Flag button - positioned top-right */}
      <TouchableOpacity
        onPress={handleReport}
        disabled={reportLoading}
        className="absolute top-2 right-2 p-1 rounded-full"
        style={{ zIndex: 10 }}
      >
        {reportLoading ? (
          <ActivityIndicator size="small" color="#dc2626" />
        ) : (
          <Ionicons name="flag-outline" size={22} color="#dc2626" />
        )}
      </TouchableOpacity>

      {/* USER INFO */}
      {item.user ? (
        <View className="flex-row items-center mb-4">
          {item.user.profileImage ? (
            <Image
              source={{ uri: item.user.profileImage }}
              className="w-10 h-10 rounded-full mr-2"
            />
          ) : null}
          <Text className="text-xl font-semibold text-gray-800">
            {item.user.location || "Unknown location"}
          </Text>
          {(item.user.city || item.user.state) && (
            <Text className="text-sm text-gray-500 ml-2">
              {[item.user.city, item.user.state].filter(Boolean).join(", ")}
            </Text>
          )}
        </View>
      ) : (
        <Text className="text-gray-500 italic mb-4">
          User info not available
        </Text>
      )}

      {/* ITEM IMAGE */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setImageModalVisible(true)}
        className="rounded-xl overflow-hidden border border-gray-100 mb-4"
      >
        <Image
          source={{ uri: item.image }}
          className="w-full h-48"
          resizeMode="cover"
        />
      </TouchableOpacity>

      {/* Fullscreen image modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={modalStyles.modalBackground}>
          <TouchableOpacity
            style={modalStyles.closeButton}
            onPress={() => setImageModalVisible(false)}
            accessibilityLabel="Close full image"
          >
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          <Image
            source={{ uri: item.image }}
            style={modalStyles.fullImage}
            resizeMode="contain"
          />
        </View>
      </Modal>

      {/* ITEM INFO */}
      <View className="-mt-2 mb-4">
        <Text className="text-lg font-bold text-gray-900">{item.object}</Text>
        <Text className="text-m text-gray-600 leading-tight pt-1">
          {item.description}
        </Text>
        <Text className="text-sm text-gray-400 pt-1">
          Found on {formatPublishDate(item.createdAt)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginVertical: 8,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
});

const modalStyles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  fullImage: {
    width: "100%",
    height: "80%",
  },
  closeButton: {
    position: "absolute",
    top: 36,
    right: 20,
    zIndex: 20,
    padding: 8,
  },
});
