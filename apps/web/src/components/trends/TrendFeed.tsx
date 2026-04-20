import React from 'react';
import { TrendCard } from './TrendCard';
import { useTrendStore } from '@/stores/trendStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, SlidersHorizontal, Activity } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Platform } from '@/types';

interface TrendFeedProps {
  initialQuery?: string;
  hideFilters?: boolean;
}

export const TrendFeed = ({ initialQuery = '', hideFilters = false }: TrendFeedProps) => {
  const trends = useTrendStore(s => s.trends);
  const isLoading = useTrendStore(s => s.isLoading);
  const error = useTrendStore(s => s.error);
  const fetchTrends = useTrendStore(s => s.fetchTrends);

  const [search, setSearch] = React.useState(initialQuery);
  const [sortBy, setSortBy] = React.useState<'score' | 'recency' | 'volume'>('score');
  const [platformFilter, setPlatformFilter] = React.useState<Platform | 'all'>('all');

  React.useEffect(() => {
    fetchTrends(initialQuery, platformFilter === 'all' ? undefined : [platformFilter]);
  }, [fetchTrends, platformFilter, initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTrends(search, platformFilter === 'all' ? undefined : [platformFilter]);
  };

  const handlePlatformChange = (value: string) => {
    const allowed: Array<Platform | 'all'> = ['all', 'twitter', 'reddit', 'news', 'linkedin', 'hacker_news'];
    if (allowed.includes(value as Platform | 'all')) {
      setPlatformFilter(value as Platform | 'all');
    }
  };

  const handleSortChange = (value: string) => {
    const allowed: Array<'score' | 'recency' | 'volume'> = ['score', 'recency', 'volume'];
    if (allowed.includes(value as 'score' | 'recency' | 'volume')) {
      setSortBy(value as 'score' | 'recency' | 'volume');
    }
  };

  const sortedTrends = React.useMemo(() => {
    const list = [...trends];
    if (sortBy === 'score') return list.sort((a, b) => b.score - a.score);
    if (sortBy === 'volume') return list.sort((a, b) => b.volume - a.volume);
    if (sortBy === 'recency') return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return list;
  }, [trends, sortBy]);

  return (
    <div className="space-y-6">
      {!hideFilters && (
        <div className="bg-card border rounded-lg p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <form onSubmit={handleSearch} className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trends by keyword..."
              className="pl-9"
            />
          </form>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Select value={platformFilter} onValueChange={handlePlatformChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="All platforms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All platforms</SelectItem>
                <SelectItem value="twitter">Twitter / X</SelectItem>
                <SelectItem value="reddit">Reddit</SelectItem>
                <SelectItem value="news">News</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="w-[140px]">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3 h-3" />
                  <SelectValue placeholder="Sort by" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score">Top Score</SelectItem>
                <SelectItem value="recency">Most Recent</SelectItem>
                <SelectItem value="volume">Highest Volume</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {error && <div className="p-4 bg-destructive/10 text-destructive rounded-md">{error}</div>}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-muted/50 animate-pulse rounded-lg border" />
          ))}
        </div>
      ) : sortedTrends.length === 0 ? (
        <div className="text-center py-12 px-4 border rounded-lg bg-muted/20">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No trends found</h3>
          <p className="text-muted-foreground">Try adjusting your filters or search terms to find what you're looking for.</p>
          {search && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearch('');
                fetchTrends('', platformFilter === 'all' ? undefined : [platformFilter]);
              }}
            >
              Clear search
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedTrends.map((trend) => (
            <TrendCard key={trend.id} item={trend} />
          ))}
        </div>
      )}
    </div>
  );
};