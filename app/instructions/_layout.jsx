import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { TouchableOpacity } from "react-native";

function CustomBackButton() {
  const router = useRouter();
  return (
    <TouchableOpacity style={{ marginLeft: 16 }} onPress={() => router.back()}>
      <Ionicons name="arrow-back" size={24} color="#111" />
    </TouchableOpacity>
  );
}

export default function InstructionsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
          headerTitle: "Instructions",
          headerBackTitleVisible: false,
          headerTitleAlign: "center",
          headerLeft: () => <CustomBackButton />,
        }}
      />
    </Stack>
  );
}
