import { View, Text, ActivityIndicator } from "react-native";
import React from "react";

const Loader = ({ size = "large" }) => {
  return (
    <View className="flex-1 justify-center items-center">
      <ActivityIndicator size={size} color="#4B5563" />
      <Text className="text-gray-500 mt-2 text-sm">Loading content...</Text>
    </View>
  );
};

export default Loader;
