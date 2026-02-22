export interface FeedSource {
  name: string;
  url: string;
  category: "wire" | "competitor";
}

export interface RawStory {
  title: string;
  link: string;
  description: string;
  pubDate: Date;
  source: string;
  category?: string;
  guid: string;
}
