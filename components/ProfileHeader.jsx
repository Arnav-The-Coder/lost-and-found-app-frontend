import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "../store/authStore";
import { formatMemberSince } from "../lib/utils";
import { Ionicons } from "@expo/vector-icons";

const ProfileHeader = () => {
  const { user } = useAuthStore();
  const router = useRouter();

  if (!user) return null;

  return (
    <View
      style={styles.container}
      className="flex-row items-center bg-white rounded-xl mx-6 mt-6 p-4"
    >
      <Image
        source={{ uri: user.profileImage }}
        className="w-20 h-20 rounded-full mr-6 border border-gray-200"
        resizeMode="cover"
        onError={(e) =>
          console.log("ProfileHeader Image Load Error:", e.nativeEvent)
        }
      />
      <View className="flex-col flex-1 justify-center">
        <Text
          className="text-xl font-bold text-gray-800"
          numberOfLines={1} // Prevents text from wrapping too much.
          ellipsizeMode="tail" // Adds "..." if text is truncated.
        >
          {user.location}
        </Text>
        <Text
          className="text-sm text-gray-500 mt-0.5"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {user.email}
        </Text>
        <Text className="text-xs text-gray-400 mt-1">
          Joined {formatMemberSince(user.createdAt)}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => router.push("/instructions")}
        className="p-1"
      >
        <Ionicons name="information-circle-outline" size={20} color="#6B7280" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android elevation 2.
      },
    }),
  },
});

export default ProfileHeader;
