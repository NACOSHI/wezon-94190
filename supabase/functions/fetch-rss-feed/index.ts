import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Default tech RSS feeds
const DEFAULT_FEEDS = [
  'https://techcrunch.com/feed/',
  'https://feeds.bbci.co.uk/news/technology/rss.xml',
  'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml',
];

interface FeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
  imageUrl?: string;
}

function extractImageFromContent(content: string): string | undefined {
  const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
  return imgMatch ? imgMatch[1] : undefined;
}

function parseRSSItem(item: string, source: string): FeedItem | null {
  try {
    const titleMatch = item.match(/<title[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/s);
    const linkMatch = item.match(/<link[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/link>/s);
    const descMatch = item.match(/<description[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/s);
    const pubDateMatch = item.match(/<pubDate[^>]*>(.*?)<\/pubDate>/s);
    const mediaMatch = item.match(/<media:content[^>]+url="([^"]+)"/);
    const enclosureMatch = item.match(/<enclosure[^>]+url="([^"]+)"/);

    if (!titleMatch || !linkMatch) return null;

    const description = descMatch ? descMatch[1].replace(/<[^>]+>/g, '').trim() : '';
    const imageUrl = mediaMatch?.[1] || enclosureMatch?.[1] || extractImageFromContent(item);

    return {
      title: titleMatch[1].trim(),
      link: linkMatch[1].trim(),
      description: description.substring(0, 200) + (description.length > 200 ? '...' : ''),
      pubDate: pubDateMatch ? pubDateMatch[1].trim() : new Date().toISOString(),
      source,
      imageUrl,
    };
  } catch {
    return null;
  }
}

function extractSourceName(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    if (hostname.includes('techcrunch')) return 'TechCrunch';
    if (hostname.includes('bbc')) return 'BBC Tech';
    if (hostname.includes('nytimes')) return 'NY Times';
    if (hostname.includes('wired')) return 'Wired';
    if (hostname.includes('theverge')) return 'The Verge';
    return hostname.replace('www.', '').split('.')[0];
  } catch {
    return 'Unknown';
  }
}

async function fetchFeed(url: string): Promise<FeedItem[]> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WezonRSSReader/1.0)',
      },
    });

    if (!response.ok) {
      console.error(`Failed to fetch ${url}: ${response.status}`);
      return [];
    }

    const xml = await response.text();
    const source = extractSourceName(url);
    
    // Extract items from RSS feed
    const itemMatches = xml.match(/<item[^>]*>[\s\S]*?<\/item>/g) || [];
    
    return itemMatches
      .map(item => parseRSSItem(item, source))
      .filter((item): item is FeedItem => item !== null)
      .slice(0, 5); // Limit to 5 items per feed
  } catch (error) {
    console.error(`Error fetching feed ${url}:`, error);
    return [];
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { feeds = DEFAULT_FEEDS, limit = 15 } = await req.json().catch(() => ({}));
    
    console.log('Fetching RSS feeds:', feeds);

    // Fetch all feeds in parallel
    const feedResults = await Promise.all(feeds.map(fetchFeed));
    
    // Flatten and sort by date
    const allItems = feedResults
      .flat()
      .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime())
      .slice(0, limit);

    console.log(`Fetched ${allItems.length} items from ${feeds.length} feeds`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        items: allItems,
        fetchedAt: new Date().toISOString(),
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in fetch-rss-feed:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: errorMessage,
        items: [],
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
