import { ActivityIndicator, StatusBar, Text, View } from "react-native";

const Loader = ({ size = "large" }) => {
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
      <View className="flex-1 justify-center items-center bg-[#F9FAFB]">
        <ActivityIndicator size={size} color="#4B5563" />
        <Text className="text-gray-500 mt-2 text-sm">Loading content...</Text>
      </View>
    </>
  );
};

export default Loader;
