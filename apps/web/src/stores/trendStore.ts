import { create } from 'zustand';
import { TrendItem, Platform } from '../types';
import { apiUrl } from '@/lib/api';

interface TrendState {
  trends: TrendItem[];
  trendingIdeas: TrendItem[];
  isLoading: boolean;
  isIdeasLoading: boolean;
  error: string | null;
  ideasError: string | null;
  fetchTrends: (query?: string, platforms?: Platform[]) => Promise<void>;
  fetchTrendingIdeas: () => Promise<void>;
  deduplicate: (items: TrendItem[]) => TrendItem[];
}

export const useTrendStore = create<TrendState>()((set, get) => ({
  trends: [],
  trendingIdeas: [],
  isLoading: false,
  isIdeasLoading: false,
  error: null,
  ideasError: null,
  deduplicate: (items) => {
    const seen = new Map<string, TrendItem>();
    items.forEach((item) => {
      const key = item.title.substring(0, 10).toLowerCase();
      if (seen.has(key)) {
        const existing = seen.get(key)!;
        seen.set(key, {
          ...existing,
          volume: existing.volume + item.volume,
          score: Math.max(existing.score, item.score),
          keywords: Array.from(new Set([...existing.keywords, ...item.keywords])),
          isDuplicate: false,
        });
      } else {
        seen.set(key, { ...item });
      }
    });
    return Array.from(seen.values()).sort((a, b) => b.score - a.score);
  },
  fetchTrendingIdeas: async () => {
    if (get().isIdeasLoading) return;
    set({ isIdeasLoading: true, ideasError: null });
    try {
      const res = await fetch(apiUrl('/api/trends/ideas'));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.json();
      const deduped = get().deduplicate(raw);
      const topIdeas = deduped.sort((a, b) => b.score - a.score).slice(0, 3);
      set({ trendingIdeas: topIdeas, isIdeasLoading: false });
    } catch (err) {
      set({ ideasError: err instanceof Error ? err.message : 'Failed to load trending ideas', isIdeasLoading: false });
    }
  },
  fetchTrends: async (query, platforms) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (platforms && platforms.length > 0) params.append('platforms', platforms.join(','));
      
      const res = await fetch(apiUrl(`/api/trends?${params.toString()}`));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const raw = await res.json();
      const deduped = get().deduplicate(raw);
      set({ trends: deduped, isLoading: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch trends', isLoading: false });
    }
  },
}));