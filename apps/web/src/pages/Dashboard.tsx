import React, { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useMonitorStore } from '@/stores/monitorStore';
import { useTrendStore } from '@/stores/trendStore';
import { TrendFeed } from '@/components/trends/TrendFeed';
import { TrendCard } from '@/components/trends/TrendCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, AlertTriangle, LoaderCircle, TrendingUp } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const user = useAuthStore(state => state.user);
  
  const monitors = useMonitorStore(s => s.monitors);
  const fetchMonitors = useMonitorStore(s => s.fetchMonitors);

  const trendingIdeas = useTrendStore(s => s.trendingIdeas);
  const isIdeasLoading = useTrendStore(s => s.isIdeasLoading);
  const ideasError = useTrendStore(s => s.ideasError);
  const fetchTrendingIdeas = useTrendStore(s => s.fetchTrendingIdeas);

  const activeMonitors = monitors.filter(m => m.isActive);
  const totalAlertRules = monitors.reduce((acc, m) => acc + m.alertRules.length, 0);

  // Combine all queries from active monitors for the personalized feed
  const personalizedQuery = activeMonitors.map(m => m.query).join(' OR ');

  useEffect(() => {
    fetchMonitors();
    fetchTrendingIdeas();
  }, [fetchMonitors, fetchTrendingIdeas]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground">Here is your personalized trend overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Monitors</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeMonitors.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Out of {monitors.length} total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Alert Rules</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAlertRules}</div>
            <p className="text-xs text-muted-foreground mt-1">Configured across all monitors</p>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 border-orange-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-orange-800">System Status</CardTitle>
            <LoaderCircle className="w-4 h-4 text-orange-600 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">Live</div>
            <p className="text-xs text-orange-700/80 mt-1">Listening to 5+ sources</p>
          </CardContent>
        </Card>
      </div>

      <section className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-semibold">Trending Ideas</h2>
            <p className="text-sm text-muted-foreground">Top signals across the public web right now.</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const el = document.getElementById('trend-feeds');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            Explore feeds
          </Button>
        </div>

        {ideasError && (
          <div className="p-4 bg-destructive/10 text-destructive rounded-md mb-4">{ideasError}</div>
        )}

        {isIdeasLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-muted/50 animate-pulse rounded-lg border" />
            ))}
          </div>
        ) : trendingIdeas.length === 0 ? (
          <div className="text-center py-10 px-4 border rounded-lg bg-muted/20">
            <TrendingUp className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-semibold mb-1">No trending ideas yet</h3>
            <p className="text-muted-foreground">Check back soon for the latest signals across sources.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {trendingIdeas.map((trend) => (
              <TrendCard key={trend.id} item={trend} />
            ))}
          </div>
        )}
      </section>

      <Tabs defaultValue="personalized" className="w-full" id="trend-feeds">
        <div className="flex items-center justify-between mb-6">
          <TabsList>
            <TabsTrigger value="personalized">My Feed</TabsTrigger>
            <TabsTrigger value="discover">Discover</TabsTrigger>
          </TabsList>
          <Button variant="outline" size="sm" asChild>
            <Link to="/monitors">Manage Monitors</Link>
          </Button>
        </div>

        <TabsContent value="personalized" className="m-0">
          {activeMonitors.length === 0 ? (
            <div className="text-center py-12 px-4 border rounded-lg bg-muted/20">
              <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No active monitors</h3>
              <p className="text-muted-foreground mb-6">Create a monitor to start seeing personalized trends here.</p>
              <Button asChild className="bg-orange-500 hover:bg-orange-600">
                <Link to="/monitors">Create Monitor</Link>
              </Button>
            </div>
          ) : (
            <TrendFeed initialQuery={personalizedQuery} />
          )}
        </TabsContent>

        <TabsContent value="discover" className="m-0">
          <TrendFeed />
        </TabsContent>
      </Tabs>
    </div>
  );
}