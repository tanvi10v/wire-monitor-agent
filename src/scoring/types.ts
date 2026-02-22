export interface ScoredStory {
  title: string;
  link: string;
  source: string;
  pubDate: Date;
  relevanceScore: number;   // 1-10
  urgencyScore: number;     // 1-10
  audienceFitScore: number;  // 1-10
  overallScore: number;     // weighted average
  summary: string;          // one-line summary
  suggestedAngle: string;   // editorial angle suggestion
  category: string;         // e.g., Politics, Business, Technology
}
