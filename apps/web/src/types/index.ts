export type Platform = 'twitter' | 'reddit' | 'news' | 'hacker_news' | 'linkedin';

export interface User {
  id: string;
  name: string;
  email: string;
  preferences: {
    emailAlerts: boolean;
    pushAlerts: boolean;
    theme: 'light' | 'dark' | 'system';
  };
}

export interface TrendItem {
  id: string;
  title: string;
  summary: string;
  source: Platform;
  url: string;
  timestamp: string; // ISO string
  score: number; // 0-100 relevance/velocity score
  volume: number; // Mention count
  keywords: string[];
  history: number[]; // Array of last 7 days volume for sparkline
  isDuplicate?: boolean;
}

export interface AlertRule {
  id: string;
  monitorId: string;
  type: 'volume_spike' | 'new_trend' | 'sustained_high';
  threshold: number; // e.g., > 1000 volume, or > 50 score
  frequency: 'realtime' | 'hourly' | 'daily' | 'weekly';
  channels: ('email' | 'in-app' | 'push')[];
}

export interface Monitor {
  id: string;
  userId: string;
  name: string;
  query: string; // e.g., "AI OR Machine Learning -crypto"
  platforms: Platform[];
  isActive: boolean;
  createdAt: string;
  alertRules: AlertRule[];
}
