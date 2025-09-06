import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";

const SearchBar = ({
  value,
  onChange,
  locations = [],
  selectedLocation,
  onLocationChange,
}) => {
  const [open, setOpen] = useState(false);

  const locationOptions = [
    { label: "All Locations", value: "all" },
    ...locations.map((loc) => ({ label: loc, value: loc })),
  ];

  return (
    <View style={styles.container}>
      {/* Search input */}
      <View style={styles.inputContainer}>
        <Ionicons name="search-outline" size={18} color="#6B7280" />
        <TextInput
          placeholder="Search items..."
          style={styles.textInput}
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
            style={{ marginLeft: 8 }}
          />
        )}
      </View>
      {/* Divider */}
      <View style={styles.divider} />
      {/* Dropdown */}
      <View style={styles.dropdownWrapper}>
        <DropDownPicker
          open={open}
          value={selectedLocation}
          items={locationOptions}
          setOpen={setOpen}
          setValue={onLocationChange}
          containerStyle={{ zIndex: 1000, elevation: 1000, width: "100%" }}
          style={{ borderWidth: 0, backgroundColor: "#fff" }} // removes border
          dropDownContainerStyle={{
            borderWidth: 0, // removes dropdown container border
            backgroundColor: "#fff",
            zIndex: 1000,
            elevation: 1000,
          }}
          zIndex={1000}
          zIndexInverse={3000}
          listMode="SCROLLVIEW"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "white",
    marginBottom: 12,
    alignItems: "center",
    overflow: "visible",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
    minHeight: 46, // Ensures enough height for dropdown and input
  },
  inputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  textInput: {
    marginLeft: 8,
    flex: 1,
    fontSize: 16,
    color: "#374151",
    backgroundColor: "transparent",
  },
  divider: {
    width: 1,
    backgroundColor: "#E5E7EB",
    height: 28,
  },
  dropdownWrapper: {
    width: 150,
    marginRight: 8,
    marginLeft: 8,
    zIndex: 1000,
    justifyContent: "center",
  },
  dropdown: {
    borderWidth: 0,
    backgroundColor: "white",
    minHeight: 38, // Matches input height
    borderRadius: 9999,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  dropdownList: {
    borderColor: "#E5E7EB",
    backgroundColor: "white",
    zIndex: 1001,
    elevation: 4,
    borderRadius: 12,
  },
  dropdownText: {
    fontSize: 16,
    color: "#374151",
  },
});

export default SearchBar;
