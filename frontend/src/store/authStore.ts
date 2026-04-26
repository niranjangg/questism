import { create } from 'zustand';
import { apiFetch } from '../lib/api';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl?: string;
  onboardingCompleted: boolean;
  arc?: string;
}

interface AuthStore {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  checkAuth: () => Promise<void>;
  login: (user: AuthUser) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  (set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true, // Start loading initially

    login: (user) => set({ user, isAuthenticated: true, isLoading: false }),

    logout: async () => {
      try {
        await apiFetch('/auth/logout', { method: 'POST' });
      } catch (err) {
        console.error('Logout error:', err);
      } finally {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    },

    checkAuth: async () => {
      set({ isLoading: true });
      try {
        const data = await apiFetch('/me');
        if (data && data.user) {
          set({
            user: {
              id: data.user.id,
              name: data.character?.name || data.user.email.split('@')[0],
              username: data.character?.username || 'user',
              email: data.user.email,
              avatarUrl: data.character?.avatarUrl || `https://api.dicebear.com/7.x/identicon/svg?seed=${data.user.email}`,
              onboardingCompleted: data.character?.onboardingCompleted || false,
              arc: data.character?.arc,
            },
            isAuthenticated: true,
            isLoading: false,
          });
          
          // Dynamically import to avoid circular dependency issues at boot
          const { useGameStore } = await import('./gameStore');
          useGameStore.getState().syncState(data);
          
        } else {
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      } catch (err) {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    },
  })
);
