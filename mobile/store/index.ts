import { create } from 'zustand';
import { ThemeMode, getTheme, Theme } from '@/utils/theme';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () =>
    set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false }),
}));

interface ThemeState {
  mode: ThemeMode;
  theme: Theme;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  theme: getTheme('light'),
  setMode: (mode) => set({ mode, theme: getTheme(mode) }),
  toggleMode: () => {
    const newMode = get().mode === 'light' ? 'dark' : 'light';
    set({ mode: newMode, theme: getTheme(newMode) });
  },
}));

interface ChatState {
  activeChatId: string | null;
  typingUsers: Record<string, string[]>;
  setActiveChat: (chatId: string | null) => void;
  setTyping: (chatId: string, userIds: string[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  activeChatId: null,
  typingUsers: {},
  setActiveChat: (activeChatId) => set({ activeChatId }),
  setTyping: (chatId, userIds) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [chatId]: userIds },
    })),
}));
