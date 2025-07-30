import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuthStore } from "../store/authStore";

// Create the Auth Context.
const AuthContext = createContext(null);

// Auth Provider Component.
export function AuthProvider({ children }) {
  const isMounted = useRef(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Integrate your existing auth store state and actions.
  const {
    checkAuth,
    token, // Directly use the token from your Zustand store.
    userRole, // Directly use the userRole from your Zustand store.
    isCheckingAuth, // Directly use the isCheckingAuth state from your Zustand store.
    isLoading, // Use 'isLoading' directly from your store for API calls.
    logout: storeLogout, // Alias logout to avoid naming conflict in this context.
    login: storeLogin, // Alias login for clarity in AuthContext.
    register: storeRegister, // Alias register for clarity in AuthContext.
  } = useAuthStore();

  // Combine loading states:
  // - isCheckingAuth: from your store, for the initial app load authentication check.
  // - isLoading: from your store, for ongoing login/register API calls.
  const isLoadingCombined = isCheckingAuth || isLoading; // Correctly referencing 'isLoading'.

  // Initial check for authentication on app start.
  useEffect(() => {
    const initAuth = async () => {
      await checkAuth();
      setAuthChecked(true);
    };

    if (!isMounted.current) {
      isMounted.current = true;
      initAuth();
    }
  }, [checkAuth]);

  // Expose simplified authentication functions (login, register, logout)
  const login = async (email, password) => {
    const result = await storeLogin(email, password);
    return result;
  };

  const register = async (email, location, city, state, password) => {
    const result = await storeRegister(email, location, city, state, password);
    return result;
  };

  const logout = async () => {
    await storeLogout();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        userRole,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        isLoadingAuth: isLoadingCombined, // Correctly using 'isLoadingCombined'.
        authChecked,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to easily consume the Auth Context in any component.
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

/*
  This file creates AuthContext and AuthProvider.

  AuthProvider wraps your entire application, centralizing ALL
  authentication state (sourced from your `useAuthStore` Zustand store)
  and managing all authentication-driven redirection logic.

  It uses `useEffect` hooks to automatically navigate users based on
  their login status:
      - Logged in: Redirects to the '/(tabs)/profile' page.
      - Not logged in: Starts on the '/(tabs)/lost' page.
      - Unauthenticated access to protected pages (like 'found' or 'profile'):
  Redirects to the '/(auth)/login' page.

  The `useAuth` hook provides a simple, clean way for any component
  within your app to access the current authentication state and actions.
  This file acts as the core "authentication orchestrator" for your app's routing.
 */
