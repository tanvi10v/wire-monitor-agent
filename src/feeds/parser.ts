import Parser from "rss-parser";
import { FeedSource, RawStory } from "./types.js";
import { feedSources } from "./sources.js";
import { logger } from "../logger.js";

const rssParser = new Parser({
  timeout: 15000,
  headers: {
    "User-Agent": "WireMonitorAgent/1.0",
  },
});

async function fetchFeed(source: FeedSource): Promise<RawStory[]> {
  try {
    const feed = await rssParser.parseURL(source.url);
    const stories: RawStory[] = (feed.items || []).map((item) => ({
      title: item.title?.trim() || "Untitled",
      link: item.link || "",
      description: stripHtml(item.contentSnippet || item.content || ""),
      pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
      source: source.name,
      category: item.categories?.[0] || undefined,
      guid: item.guid || item.link || `${source.name}-${item.title}`,
    }));

    logger.info(`Fetched ${stories.length} stories from ${source.name}`);
    return stories;
  } catch (error) {
    logger.error(`Failed to fetch ${source.name}: ${error}`);
    return [];
  }
}

export async function fetchAllFeeds(): Promise<RawStory[]> {
  const results = await Promise.allSettled(
    feedSources.map((source) => fetchFeed(source))
  );

  const allStories: RawStory[] = [];
  for (const result of results) {
    if (result.status === "fulfilled") {
      allStories.push(...result.value);
    }
  }

  // Sort by publish date, newest first
  allStories.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  logger.info(`Total stories fetched: ${allStories.length}`);
  return allStories;
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);
}
