import { create } from 'zustand';
import { Monitor, AlertRule } from '../types';
import { apiUrl } from '@/lib/api';

interface MonitorState {
  monitors: Monitor[];
  isLoading: boolean;
  loaded: boolean;
  error: string | null;
  fetchMonitors: () => Promise<void>;
  addMonitor: (monitor: Omit<Monitor, 'id' | 'createdAt' | 'alertRules'>) => Promise<void>;
  updateMonitor: (id: string, updates: Partial<Monitor>) => Promise<void>;
  deleteMonitor: (id: string) => Promise<void>;
  addAlertRule: (monitorId: string, rule: Omit<AlertRule, 'id' | 'monitorId'>) => Promise<void>;
  updateAlertRule: (ruleId: string, updates: Partial<AlertRule>) => Promise<void>;
  deleteAlertRule: (monitorId: string, ruleId: string) => Promise<void>;
}

const getHeaders = () => {
  const token = localStorage.getItem('trendpulse_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const useMonitorStore = create<MonitorState>()((set, get) => ({
  monitors: [],
  isLoading: false,
  loaded: false,
  error: null,
  fetchMonitors: async () => {
    if (get().isLoading || get().loaded) return;
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(apiUrl('/api/monitors'), { headers: getHeaders() });
      if (!res.ok) throw new Error('Failed to fetch monitors');
      const monitors = await res.json();
      set({ monitors, isLoading: false, loaded: true });
    } catch (err) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Error' });
    }
  },
  addMonitor: async (monitor) => {
    try {
      const res = await fetch(apiUrl('/api/monitors'), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(monitor)
      });
      if (!res.ok) throw new Error('Failed to add monitor');
      const created = await res.json();
      set((state) => ({ monitors: [...state.monitors, created] }));
    } catch (err) {
      console.error(err);
    }
  },
  updateMonitor: async (id, updates) => {
    try {
      // Optimistic update
      set((state) => ({
        monitors: state.monitors.map((m) => (m.id === id ? { ...m, ...updates } : m))
      }));
      const res = await fetch(apiUrl(`/api/monitors/${id}`), {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates)
      });
      if (!res.ok) throw new Error('Failed to update monitor');
      const updated = await res.json();
      set((state) => ({
        monitors: state.monitors.map((m) => (m.id === id ? updated : m))
      }));
    } catch (err) {
      console.error(err);
    }
  },
  deleteMonitor: async (id) => {
    try {
      set((state) => ({ monitors: state.monitors.filter((m) => m.id !== id) }));
      const res = await fetch(apiUrl(`/api/monitors/${id}`), {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to delete monitor');
    } catch (err) {
      console.error(err);
    }
  },
  addAlertRule: async (monitorId, rule) => {
    try {
      const res = await fetch(apiUrl(`/api/monitors/${monitorId}/alerts`), {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(rule)
      });
      if (!res.ok) throw new Error('Failed to add alert rule');
      const updatedMonitor = await res.json();
      set((state) => ({
        monitors: state.monitors.map((m) => (m.id === monitorId ? updatedMonitor : m))
      }));
    } catch (err) {
      console.error(err);
    }
  },
  updateAlertRule: async (ruleId, updates) => {
    set((state) => ({
      monitors: state.monitors.map((m) => ({
        ...m,
        alertRules: m.alertRules.map((r) => r.id === ruleId ? { ...r, ...updates } : r)
      }))
    }));
  },
  deleteAlertRule: async (monitorId, ruleId) => {
    try {
      set((state) => ({
        monitors: state.monitors.map((m) =>
          m.id === monitorId
            ? { ...m, alertRules: m.alertRules.filter((r) => r.id !== ruleId) }
            : m
        )
      }));
      const res = await fetch(apiUrl(`/api/monitors/${monitorId}/alerts/${ruleId}`), {
        method: 'DELETE',
        headers: getHeaders()
      });
      if (!res.ok) throw new Error('Failed to delete alert rule');
      const updatedMonitor = await res.json();
      set((state) => ({
        monitors: state.monitors.map((m) => (m.id === monitorId ? updatedMonitor : m))
      }));
    } catch (err) {
      console.error(err);
    }
  }
}));