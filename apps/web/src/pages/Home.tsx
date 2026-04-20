import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { TrendFeed } from '@/components/trends/TrendFeed';
import { ArrowRight, BarChart3, Bell, Zap } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative py-20 overflow-hidden bg-orange-50/50">
        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-foreground">
              Discover <span className="text-orange-500">emerging trends</span> before they peak.
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              TrendPulse aggregates signals from social networks, news, and forums to surface the most relevant topics for you. Stop scrolling, start knowing.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white" asChild>
                <Link to="/signup">Start Monitoring Free <ArrowRight className="ml-2 w-4 h-4" /></Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#public-trends">View Public Trends</a>
              </Button>
            </div>
            
            <div className="mt-10 grid grid-cols-3 gap-6 pt-10 border-t">
              <div>
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <BarChart3 className="w-4 h-4 text-orange-500" />
                  Aggregate
                </div>
                <p className="text-sm text-muted-foreground">Multiple platforms, one feed.</p>
              </div>
              <div>
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <Zap className="w-4 h-4 text-orange-500" />
                  Deduplicate
                </div>
                <p className="text-sm text-muted-foreground">Cut through the noise automatically.</p>
              </div>
              <div>
                <div className="flex items-center gap-2 font-semibold mb-1">
                  <Bell className="w-4 h-4 text-orange-500" />
                  Alerts
                </div>
                <p className="text-sm text-muted-foreground">Get notified on custom thresholds.</p>
              </div>
            </div>
          </div>
          <div className="relative hidden lg:block rounded-xl overflow-hidden shadow-2xl border border-orange-100 bg-white p-2">
            <img 
              src="https://images.pexels.com/photos/18069493/pexels-photo-18069493.png?auto=compress&cs=tinysrgb&h=650&w=940" 
              alt="Data Trends" 
              className="w-full h-[500px] object-cover rounded-lg"
              crossOrigin="anonymous"
            />
          </div>
        </div>
      </section>

      <section id="public-trends" className="py-20 bg-background flex-1">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Today's Pulse</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A real-time look at what's bubbling up across the web. Create an account to set up your own personalized monitors and alert rules.
            </p>
          </div>
          
          <TrendFeed />
        </div>
      </section>
    </div>
  );
}
