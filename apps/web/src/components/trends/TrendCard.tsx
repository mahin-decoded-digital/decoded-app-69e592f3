import React from 'react';
import { TrendItem } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Clock, ExternalLink, MessageCircle, Newspaper, Share2, TrendingUp, Twitter } from 'lucide-react';

const PlatformIcon = ({ source }: { source: TrendItem['source'] }) => {
  switch (source) {
    case 'twitter': return <Twitter className="w-4 h-4" />;
    case 'reddit': return <MessageCircle className="w-4 h-4" />;
    case 'news': return <Newspaper className="w-4 h-4" />;
    case 'hacker_news': return <Activity className="w-4 h-4" />;
    case 'linkedin': return <Share2 className="w-4 h-4" />;
    default: return <Activity className="w-4 h-4" />;
  }
};

const Sparkline = ({ data }: { data: number[] }) => {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min;
  
  return (
    <div className="flex items-end h-8 gap-1 opacity-70">
      {data.map((val, i) => {
        const heightPercent = range === 0 ? 50 : ((val - min) / range) * 100;
        return (
          <div
            key={i}
            className="w-1.5 bg-orange-400 rounded-t-sm"
            style={{ height: `${Math.max(heightPercent, 10)}%` }}
            title={`Volume: ${val}`}
          />
        );
      })}
    </div>
  );
};

export const TrendCard = ({ item }: { item: TrendItem }) => {
  // Format the time since
  const timeSince = React.useMemo(() => {
    const ms = Date.now() - new Date(item.timestamp).getTime();
    const hours = Math.floor(ms / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }, [item.timestamp]);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1 capitalize font-medium">
              <PlatformIcon source={item.source} />
              {item.source.replace('_', ' ')}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeSince}
            </span>
            {item.isDuplicate && (
              <Badge variant="secondary" className="text-[10px] py-0 h-4">Merged</Badge>
            )}
          </div>
          <CardTitle className="text-lg leading-tight line-clamp-2">
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-orange-500 hover:underline">
              {item.title}
            </a>
          </CardTitle>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Score: {item.score}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pb-3 text-sm text-muted-foreground line-clamp-2">
        {item.summary}
      </CardContent>
      
      <CardFooter className="flex items-center justify-between pt-0">
        <div className="flex flex-wrap gap-1">
          {item.keywords.slice(0, 3).map((kw) => (
            <Badge key={kw} variant="secondary" className="text-xs font-normal">
              {kw}
            </Badge>
          ))}
          {item.keywords.length > 3 && (
            <Badge variant="secondary" className="text-xs font-normal">
              +{item.keywords.length - 3}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">{item.volume.toLocaleString()}</span> mentions
          </div>
          <Sparkline data={item.history} />
        </div>
      </CardFooter>
    </Card>
  );
};
