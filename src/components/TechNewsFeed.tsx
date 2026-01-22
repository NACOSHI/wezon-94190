import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Newspaper, 
  RefreshCw, 
  ExternalLink, 
  Clock, 
  ChevronDown,
  ChevronUp,
  Rss
} from 'lucide-react';
import { useRSSFeed, FeedItem } from '@/hooks/useRSSFeed';

interface TechNewsFeedProps {
  compact?: boolean;
  maxItems?: number;
}

const NewsItemSkeleton = () => (
  <div className="flex gap-3 p-3 border-b border-border/50 last:border-0">
    <Skeleton className="h-16 w-16 rounded-md flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-3 w-3/4" />
      <Skeleton className="h-3 w-1/4" />
    </div>
  </div>
);

const NewsItem = ({ 
  item, 
  formatDate,
  compact 
}: { 
  item: FeedItem; 
  formatDate: (date: string) => string;
  compact?: boolean;
}) => {
  const sourceColors: Record<string, string> = {
    'TechCrunch': 'bg-green-500/20 text-green-600 dark:text-green-400',
    'BBC Tech': 'bg-red-500/20 text-red-600 dark:text-red-400',
    'NY Times': 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
    'Wired': 'bg-purple-500/20 text-purple-600 dark:text-purple-400',
    'The Verge': 'bg-orange-500/20 text-orange-600 dark:text-orange-400',
  };

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 border-b border-border/50 last:border-0 hover:bg-accent/50 transition-colors group"
    >
      {item.imageUrl && !compact && (
        <div className="h-16 w-16 rounded-md overflow-hidden flex-shrink-0 bg-muted">
          <img
            src={item.imageUrl}
            alt=""
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
          {item.title}
        </h4>
        {!compact && item.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
            {item.description}
          </p>
        )}
        <div className="flex items-center gap-2 mt-2">
          <Badge 
            variant="secondary" 
            className={`text-[10px] px-1.5 py-0 ${sourceColors[item.source] || 'bg-muted'}`}
          >
            {item.source}
          </Badge>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDate(item.pubDate)}
          </span>
          <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
        </div>
      </div>
    </a>
  );
};

export const TechNewsFeed: React.FC<TechNewsFeedProps> = ({ 
  compact = false,
  maxItems = 10 
}) => {
  const [expanded, setExpanded] = useState(false);
  const { items, isLoading, error, refresh, formatDate, lastFetched } = useRSSFeed({
    limit: maxItems,
    autoRefresh: true,
    refreshInterval: 5 * 60 * 1000, // 5 minutes
  });

  const displayItems = expanded ? items : items.slice(0, compact ? 3 : 5);

  return (
    <Card className="luxury-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <Rss className="h-4 w-4 text-primary" />
            </div>
            Tech News
          </CardTitle>
          <div className="flex items-center gap-2">
            {lastFetched && (
              <span className="text-[10px] text-muted-foreground hidden sm:block">
                Updated {formatDate(lastFetched.toISOString())}
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={refresh}
              disabled={isLoading}
              className="h-8 w-8"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {error ? (
          <div className="p-6 text-center">
            <Newspaper className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" size="sm" onClick={refresh} className="mt-3">
              Try Again
            </Button>
          </div>
        ) : isLoading && items.length === 0 ? (
          <div>
            {[...Array(compact ? 3 : 5)].map((_, i) => (
              <NewsItemSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center">
            <Newspaper className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No news available</p>
          </div>
        ) : (
          <>
            <ScrollArea className={expanded ? 'h-[400px]' : undefined}>
              <div>
                {displayItems.map((item, index) => (
                  <NewsItem 
                    key={`${item.link}-${index}`} 
                    item={item} 
                    formatDate={formatDate}
                    compact={compact}
                  />
                ))}
              </div>
            </ScrollArea>
            {items.length > (compact ? 3 : 5) && (
              <Button
                variant="ghost"
                className="w-full rounded-none border-t border-border/50 h-10"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-2" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Show More ({items.length - (compact ? 3 : 5)} more)
                  </>
                )}
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default TechNewsFeed;
