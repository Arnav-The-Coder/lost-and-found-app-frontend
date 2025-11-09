import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { API_URL } from "../constants/api";

export default function ContactAdminModal({ visible, onClose, token }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!visible) setMessage("");
  }, [visible]);

  const sendMessage = async () => {
    if (!message.trim()) {
      Alert.alert("Validation", "Please enter a message.");
      return;
    }
    setSending(true);
    try {
      // Replace with your actual API URL
      const response = await fetch(`${API_URL}/api/contact/contact-admin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to send");
      Alert.alert("Success", "Message sent to support.");
      setMessage("");
      onClose();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-[#00000099] justify-center p-5">
        <View className="bg-white rounded-lg p-5 max-h-[80%]">
          <Text className="text-lg font-bold mb-4">Contact Support</Text>
          <Text className="mb-2">
            Share your message or feedback below. Add your email if you'd like a
            response back:
          </Text>
          <TextInput
            className="border border-gray-300 rounded-md h-24 p-2 text-top mb-4"
            multiline
            value={message}
            onChangeText={setMessage}
            placeholder="Type your message..."
          />
          <View className="flex-row justify-end">
            <TouchableOpacity
              onPress={onClose}
              className="py-2 px-4 mr-2 bg-gray-200 rounded-md"
              disabled={sending}
            >
              <Text>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={sendMessage}
              disabled={sending}
              className="bg-blue-500 py-2 px-4 rounded-md min-w-[70px] items-center"
            >
              {sending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white">Send</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
