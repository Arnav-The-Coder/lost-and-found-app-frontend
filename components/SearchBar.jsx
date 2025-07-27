import { View, TextInput, Platform, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const SearchBar = ({ value, onChange }) => {
  return (
    <View
      className="flex-row items-center bg-white px-3 py-2 rounded-full border border-gray-200 mb-4 transition-all duration-200"
      style={styles.container}
    >
      <Ionicons name="search-outline" size={18} color="#6B7280" />
      <TextInput
        placeholder="Search items..."
        className="ml-2 flex-1 text-base text-gray-700 placeholder-gray-400 font-normal leading-[16px]"
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <Ionicons
          name="close-circle-outline"
          size={18}
          color="#9CA3AF"
          onPress={() => onChange("")}
          className="ml-2 active:opacity-75"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 1, // Android elevation for shadow.
      },
    }),
  },
});

export default SearchBar;
