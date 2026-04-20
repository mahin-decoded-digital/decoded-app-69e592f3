import { create } from 'zustand';
import { User } from '../types';
import { apiUrl } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isInitializing: boolean;
  login: (email: string, name: string) => Promise<void>;
  signup: (email: string, name: string) => Promise<void>;
  logout: () => void;
  updatePreferences: (prefs: Partial<User['preferences']>) => Promise<void>;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  token: localStorage.getItem('trendpulse_token'),
  isInitializing: true,
  login: async (email, name) => {
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });
      if (!res.ok) throw new Error('Login failed');
      const data = await res.json();
      localStorage.setItem('trendpulse_token', data.token);
      set({ user: data.user, token: data.token });
    } catch (err) {
      console.error(err);
    }
  },
  signup: async (email, name) => {
    try {
      const res = await fetch(apiUrl('/api/auth/signup'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name }),
      });
      if (!res.ok) throw new Error('Signup failed');
      const data = await res.json();
      localStorage.setItem('trendpulse_token', data.token);
      set({ user: data.user, token: data.token });
    } catch (err) {
      console.error(err);
    }
  },
  logout: () => {
    localStorage.removeItem('trendpulse_token');
    set({ user: null, token: null });
  },
  updatePreferences: async (prefs) => {
    const { token, user } = get();
    if (!token || !user) return;
    try {
      // Optimistic update
      set({ user: { ...user, preferences: { ...user.preferences, ...prefs } } });
      const res = await fetch(apiUrl('/api/auth/preferences'), {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ preferences: prefs }),
      });
      if (!res.ok) throw new Error('Update failed');
      const data = await res.json();
      set({ user: data.user });
    } catch (err) {
      console.error(err);
    }
  },
  initAuth: async () => {
    const token = localStorage.getItem('trendpulse_token');
    if (!token) {
      set({ isInitializing: false });
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/auth/me'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Invalid token');
      const data = await res.json();
      set({ user: data.user, isInitializing: false });
    } catch (err) {
      localStorage.removeItem('trendpulse_token');
      set({ user: null, token: null, isInitializing: false });
    }
  }
}));