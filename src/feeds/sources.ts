import { FeedSource } from "./types.js";

export const feedSources: FeedSource[] = [
  // Wire Agencies
  {
    name: "PTI - Press Trust of India",
    url: "https://www.ptinews.com/feed/",
    category: "wire",
  },
  {
    name: "ANI News",
    url: "https://www.aninews.in/rss/top-news.xml",
    category: "wire",
  },
  {
    name: "Reuters - World",
    url: "https://www.reutersagency.com/feed/?taxonomy=best-sectors&post_type=best",
    category: "wire",
  },

  // Competitor Feeds (Indian News)
  {
    name: "NDTV - Top Stories",
    url: "https://feeds.feedburner.com/ndtvnews-top-stories",
    category: "competitor",
  },
  {
    name: "The Hindu",
    url: "https://www.thehindu.com/news/national/feeder/default.rss",
    category: "competitor",
  },
  {
    name: "Indian Express",
    url: "https://indianexpress.com/feed/",
    category: "competitor",
  },
  {
    name: "Hindustan Times",
    url: "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml",
    category: "competitor",
  },
];

// Add or remove sources at runtime
export function addFeedSource(source: FeedSource): void {
  feedSources.push(source);
}
