import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import OnboardingScreen from "../components/OnboardingScreen";

export default function Index() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const router = useRouter();
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const checkOnboarding = async () => {
      const seen = await AsyncStorage.getItem("hasSeenOnboarding");
      setShowOnboarding(!seen);
      setCheckingOnboarding(false);
    };
    checkOnboarding();
  }, []);

  useEffect(() => {
    if (!checkingOnboarding && !showOnboarding && !isLoadingAuth) {
      // Proceed to redirect only when auth finished loading
      setTimeout(() => {
        if (isAuthenticated) {
          router.replace("/(tabs)/profile");
        } else {
          router.replace("/(tabs)/lost");
        }
      }, 0);
    }
  }, [isAuthenticated, isLoadingAuth, checkingOnboarding, showOnboarding]);

  useEffect(() => {
    console.log(
      "Auth loading:",
      isLoadingAuth,
      "Authenticated:",
      isAuthenticated
    );
  }, [isLoadingAuth, isAuthenticated]);

  useEffect(() => {
    console.log("Index component mounted");
  }, []);

  if (isLoadingAuth || checkingOnboarding) return <Loader />;
  if (showOnboarding)
    return (
      <OnboardingScreen
        onFinish={async () => {
          await AsyncStorage.setItem("hasSeenOnboarding", "true");
          setShowOnboarding(false);
        }}
      />
    );
  return null;
}
