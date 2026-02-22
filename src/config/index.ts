import "dotenv/config";

export const config = {
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || "",
  },

  slack: {
    webhookUrl: process.env.SLACK_WEBHOOK_URL || "",
  },

  whatsapp: {
    apiUrl: process.env.WHATSAPP_API_URL || "",
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
    recipientNumbers: (process.env.WHATSAPP_RECIPIENT_NUMBERS || "")
      .split(",")
      .filter(Boolean),
  },

  agent: {
    cronSchedule: process.env.CRON_SCHEDULE || "*/30 * * * *",
    topStoriesCount: parseInt(process.env.TOP_STORIES_COUNT || "5", 10),
    dedupWindowHours: parseInt(process.env.DEDUP_WINDOW_HOURS || "24", 10),
    minRelevanceScore: parseInt(process.env.MIN_RELEVANCE_SCORE || "5", 10),
    minUrgencyScore: parseInt(process.env.MIN_URGENCY_SCORE || "4", 10),
    audienceProfile:
      process.env.AUDIENCE_PROFILE ||
      "English-language news readers in India, primarily urban, interested in politics, business, technology, and national affairs",
  },
} as const;

export function validateConfig(): void {
  if (!config.anthropic.apiKey) {
    throw new Error("ANTHROPIC_API_KEY is required");
  }

  const hasDelivery =
    config.slack.webhookUrl || config.whatsapp.accessToken;
  if (!hasDelivery) {
    throw new Error(
      "At least one delivery channel required: set SLACK_WEBHOOK_URL or WHATSAPP_ACCESS_TOKEN"
    );
  }
}
