import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import type { User } from "../types";
import { googleLogin, getMe } from "../api/api";

const TOKEN_KEY = "auth_token";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  loadToken: () => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,

  setAuth: async (user: User, token: string) => {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch {
      // SecureStore unavailable
    }
    set({ user, token, isLoading: false });
  },

  logout: async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      // SecureStore unavailable
    }
    set({ user: null, token: null, isLoading: false });
  },

  loadToken: async () => {
    set({ isLoading: true });
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        set({ token });
        const user = await getMe();
        set({ user, token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      // Token invalid or network error
      try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } catch {
        // ignore
      }
      set({ user: null, token: null, isLoading: false });
    }
  },

  loginWithGoogle: async (idToken: string) => {
    set({ isLoading: true });
    try {
      const result = await googleLogin(idToken);
      await get().setAuth(result.user, result.access_token);
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
}));
