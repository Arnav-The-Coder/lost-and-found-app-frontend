import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { API_URL } from "../constants/api";

/*
 * Zustand is a small, fast, and scalable state management solution for React applications.
 * It provides a simple API to create global state stores that can be used across components.
 * Zustand is particularly useful for managing application state in a way that is easy to 
   understand and maintain.
 */
export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  isCheckingAuth: true,
  userRole: null,

  register: async (email, location, city, state, password) => {
    set({ isLoading: true }); // Set loading state to true, because we start doing something.
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // Specifies that we are sending JSON data.
        },
        body: JSON.stringify({ email, location, city, state, password }),
      });

      const data = await response.json();

      // fetch always succeeds no matter what, unless there is a network error. Therefore, we need to check the response status.
      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      set({ isLoading: false });

      return {
        success: true,
        message: data.message,
      };
    } catch (error) {
      set({ isLoading: false });
      return {
        success: false,
        error: error.message || "An error occurred during registration.",
      };
    }
  },

  checkAuth: async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const userJson = await AsyncStorage.getItem("user");
      const userRole = await AsyncStorage.getItem("userRole");

      const user = userJson ? JSON.parse(userJson) : null;

      set({
        token,
        user,
        userRole,
      });
    } catch (error) {
      console.log("Auth check failed:", error);
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("userRole");

    set({ token: null, user: null, userRole: null });
  },

  login: async (email, password) => {
    try {
      set({ isLoading: true }); // Set loading state to true, because we start doing something.

      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // Specifies that we are sending JSON data.
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      await AsyncStorage.setItem("user", JSON.stringify(data.user));
      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("userRole", data.user.role);

      set({
        token: data.token,
        user: data.user,
        userRole: data.user.role,
        isLoading: false,
      });

      return {
        success: true,
      };
    } catch (error) {
      set({ isLoading: false });
      return {
        success: false,
        error: error.message || "An error occurred during login.",
      };
    }
  },
}));
