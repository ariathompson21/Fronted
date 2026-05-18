import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/lib/api';

interface User {
  id: string; username: string; email: string; role: string;
  is_verified: boolean; balance?: number; avatar_url?: string;
}
interface AuthState {
  user: User | null; isLoading: boolean;
  login: (email: string, password: string, twofa?: string) => Promise<any>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null, isLoading: false,
      login: async (email, password, twofa) => {
        const { data } = await api.post('/auth/login', { email, password, twofa_code: twofa });
        if (data.requires_2fa) return data;
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        set({ user: data.user });
        return data;
      },
      logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        set({ user: null });
        window.location.href = '/auth/login';
      },
      fetchMe: async () => {
        try {
          set({ isLoading: true });
          const { data } = await api.get('/users/me');
          set({ user: data });
        } catch { set({ user: null }); } finally { set({ isLoading: false }); }
      },
    }),
    { name: 'auth', partialize: (s) => ({ user: s.user }) }
  )
);
