import {
  View,
  Text,
  Pressable,
  Image,
  Platform,
  StyleSheet,
} from "react-native";

export default function OnboardingScreen({ onFinish }) {
  return (
    <View className="flex-1 bg-white justify-center px-6">
      <View className="items-center">
        <Image
          source={require("../assets/images/login-page-illustration.png")}
          className="w-full h-48 -mb-6 -mt-14 pb-0 mx-auto"
          resizeMode="cover"
        />
        <Text className="text-3xl font-bold text-center text-gray-900 mb-4">
          Welcome to Lost & Found
        </Text>

        {/* Features Subheading */}
        <Text className="text-xl font-bold text-gray-800 text-left w-full mb-3 mt-6">
          Features
        </Text>
        <Text className="text-base text-gray-700 text-left leading-relaxed w-full mb-8">
          🔍 <Text className="font-semibold text-gray-800">Lost tab:</Text>{" "}
          Search for items you have lost.
          {"\n"}
          📦 <Text className="font-semibold text-gray-800">
            Found tab:
          </Text>{" "}
          Report items you've found (login required).
          {"\n"}
          👤 <Text className="font-semibold text-gray-800">
            Profile tab:
          </Text>{" "}
          Manage your account details and found items.
        </Text>

        {/* Instructions Subheading */}
        <Text className="text-xl font-bold text-gray-800 text-left w-full mb-3">
          Instructions
        </Text>
        <Text className="text-base text-gray-700 text-left leading-relaxed w-full mb-10">
          🎓 If you're a{" "}
          <Text className="font-semibold text-gray-800">
            student/general public
          </Text>
          , focus on the Lost tab to find your items.
          {"\n"}
          🧑‍🏫 If you're a{" "}
          <Text className="font-semibold text-gray-800">coordinator</Text>, sign
          up to access Found and Profile tabs and report found items.
        </Text>
      </View>

      <Pressable
        onPress={onFinish}
        className="bg-blue-600 rounded-lg py-3 items-center shadow-sm active:opacity-80 transition-opacity duration-150"
        style={styles.shadow} // Apply platform-specific shadow styles here.
      >
        <Text className="text-white text-lg font-semibold">Get Started</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 2, // Android shadow elevation 2.
      },
    }),
  },
});
