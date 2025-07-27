import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Alert,
  Image,
  StyleSheet,
} from "react-native";
import { useState } from "react";
import { useRouter, Redirect } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "../../components/SafeScreen";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import Loader from "../../components/Loader";

import {
  API_URL,
  CLOUDINARY_URL,
  CLOUDINARY_UPLOAD_PRESET,
} from "../../constants/api";

// All the following only happens when the user navigates to this screen.
export default function Found() {
  const [object, setObject] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);
  const { token, isLoadingAuth, isAuthenticated } = useAuth();
  const router = useRouter();

  if (isLoadingAuth) return <Loader />;

  if (!isAuthenticated) {
    return <Redirect href={`/(auth)/login`} />;
  }

  const uploadImage = async () => {
    try {
      if (Platform.OS !== "web") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (permission.status !== "granted") {
          Alert.alert(
            "Permission Denied",
            "We need access to the camera to upload an image."
          );
          return;
        }
      }

      let result = await ImagePicker.launchCameraAsync({
        cameraType: ImagePicker.CameraType.back,
        allowsEditing: true,
        aspect: [1, 1], // Square image.
        quality: 0.2,
        base64: true,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);

        if (result.assets[0].base64) {
          setImageBase64(result.assets[0].base64);
        } else {
          const base64 = await FileSystem.readAsStringAsync(
            result.assets[0].uri,
            {
              encoding: FileSystem.EncodingType.Base64,
            }
          );
          setImageBase64(base64);
        }
      }
    } catch (error) {
      Alert.alert("Error", "There was a problem selecting your image.");
    }
  };

  // Replace axios with fetch
  async function uploadToCloudinary(base64) {
    const data = {
      file: `data:image/jpeg;base64,${base64}`,
      upload_preset: CLOUDINARY_UPLOAD_PRESET,
    };

    const response = await fetch(CLOUDINARY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorRes = await response.text();
      console.error("Cloudinary upload failed:", errorRes);
      throw new Error("Image upload failed.");
    }

    const resData = await response.json();
    return resData.secure_url; // Cloudinary URL.
  }

  const handleSubmit = async () => {
    if (!object || !description || !imageBase64) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      // 1. Upload image to Cloudinary and get the URL
      const imageUrl = await uploadToCloudinary(imageBase64);

      // 2. Send lost item report to your backend
      const response = await fetch(`${API_URL}/api/lost/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          object,
          description,
          image: imageUrl,
        }),
      });

      const rawText = await response.text();
      let data;
      try {
        data = JSON.parse(rawText);
      } catch (jsonErr) {
        console.error("Non-JSON response:", rawText);
        throw new Error("Server did not return JSON. See console for details.");
      }

      if (!response.ok) {
        throw new Error(data?.message || "Something went wrong");
      }

      Alert.alert("Success", "You have successfully reported the lost item!");

      setObject("");
      setDescription("");
      setImage(null);
      setImageBase64(null);

      router.push("/");
    } catch (error) {
      if (error.response) {
        console.error("Cloudinary error:", error.response.data);
        Alert.alert("Cloudinary error", JSON.stringify(error.response.data));
      } else {
        Alert.alert("Error", error.message || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          className="bg-[#F9FAFB]"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 justify-center items-center px-6 py-10">
            <View style={[styles.formCard, styles.shadow]}>
              {/* HEADER */}
              <View className="mb-6">
                <Text className="text-2xl font-bold text-gray-800 text-center">
                  Report Found Item
                </Text>
                <Text className="text-sm text-gray-500 text-center mt-1">
                  Help others recover their lost belongings.
                </Text>
              </View>

              {/* OBJECT NAME */}
              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-700 mb-3">
                  Item
                </Text>
                <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-xl px-3 py-2">
                  <Ionicons name="pricetag-outline" size={20} color="#4B5563" />
                  <TextInput
                    className="flex-1 ml-2 text-gray-800 text-base leading-[17px]"
                    placeholder="e.g. Backpack"
                    value={object}
                    onChangeText={setObject}
                    autoCapitalize="none"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* DESCRIPTION */}
              <View className="mb-6">
                <Text className="text-sm font-semibold text-gray-700 mb-3">
                  Description
                </Text>
                <View className="bg-gray-50 border border-gray-300 rounded-xl px-3 py-2">
                  <TextInput
                    className="text-gray-800 text-base leading-[17px] h-20"
                    placeholder="Describe the lost item..."
                    multiline
                    value={description}
                    onChangeText={setDescription}
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* IMAGE PICKER */}
              <View className="mb-10">
                <Text className="text-sm font-semibold text-gray-700 mb-3">
                  Photo
                </Text>
                <TouchableOpacity
                  onPress={uploadImage}
                  className="bg-gray-100 border border-dashed border-gray-300 rounded-xl h-40 justify-center items-center"
                >
                  {image ? (
                    <Image
                      source={{ uri: image }}
                      className="w-full h-full rounded-xl"
                      resizeMode="cover"
                    />
                  ) : (
                    <View className="items-center">
                      <Ionicons
                        name="camera-outline"
                        size={40}
                        color="#9CA3AF"
                      />
                      <Text className="text-gray-500 mt-2 text-sm">
                        Tap to take a picture
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              {/* SUBMIT BUTTON */}
              <TouchableOpacity
                className="bg-green-600 rounded-xl py-3 flex items-center justify-center mb-4 shadow-sm active:opacity-80"
                onPress={handleSubmit}
                disabled={loading}
                style={Platform.OS === "android" ? styles.shadow : undefined}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <View className="flex-row items-center space-x-2">
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={20}
                      color="white"
                    />
                    <Text className="text-white text-base font-semibold">
                      {" "}
                      Submit
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e7eb", // Tailwind gray-200.
    borderRadius: 20,
    padding: 24,
    width: "100%",
    maxWidth: 400,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2, // Android shadow elevation of 2.
      },
    }),
  },
});
