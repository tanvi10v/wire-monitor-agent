import Anthropic from "@anthropic-ai/sdk";
import { config } from "../config/index.js";
import { RawStory } from "../feeds/types.js";
import { ScoredStory } from "./types.js";
import { logger } from "../logger.js";

const client = new Anthropic({ apiKey: config.anthropic.apiKey });

const SCORING_PROMPT = `You are a wire desk editor AI assistant for a newsroom.

AUDIENCE PROFILE: ${config.agent.audienceProfile}

You will receive a batch of news stories from wire feeds and competitors. For each story, provide:

1. **relevance_score** (1-10): How relevant is this to our audience?
2. **urgency_score** (1-10): How time-sensitive is this? (breaking = 10, feature = 2)
3. **audience_fit_score** (1-10): How well does this match our readership profile?
4. **summary**: A single compelling sentence summarizing the story (max 120 chars)
5. **suggested_angle**: How our newsroom should cover this differently (max 150 chars)
6. **category**: One of: Politics, Business, Technology, Sports, Entertainment, Health, Science, World, National, Crime, Environment, Education

Respond with valid JSON only. Return an array of objects, one per story, in this exact format:
[
  {
    "index": 0,
    "relevance_score": 8,
    "urgency_score": 9,
    "audience_fit_score": 7,
    "summary": "...",
    "suggested_angle": "...",
    "category": "Politics"
  }
]`;

export async function scoreStories(stories: RawStory[]): Promise<ScoredStory[]> {
  if (stories.length === 0) return [];

  // Batch stories in chunks of 20 to stay within token limits
  const batchSize = 20;
  const scored: ScoredStory[] = [];

  for (let i = 0; i < stories.length; i += batchSize) {
    const batch = stories.slice(i, i + batchSize);
    const batchScored = await scoreBatch(batch, i);
    scored.push(...batchScored);
  }

  // Sort by overall score descending
  scored.sort((a, b) => b.overallScore - a.overallScore);

  logger.info(`Scored ${scored.length} stories. Top score: ${scored[0]?.overallScore ?? 0}`);
  return scored;
}

async function scoreBatch(stories: RawStory[], startIndex: number): Promise<ScoredStory[]> {
  const storiesText = stories
    .map(
      (s, i) =>
        `[Story ${i}]\nTitle: ${s.title}\nSource: ${s.source}\nDate: ${s.pubDate.toISOString()}\nDescription: ${s.description}\n`
    )
    .join("\n---\n");

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `Score these ${stories.length} stories:\n\n${storiesText}`,
        },
      ],
      system: SCORING_PROMPT,
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      logger.error("Claude response did not contain valid JSON array");
      return [];
    }

    const scores = JSON.parse(jsonMatch[0]) as Array<{
      index: number;
      relevance_score: number;
      urgency_score: number;
      audience_fit_score: number;
      summary: string;
      suggested_angle: string;
      category: string;
    }>;

    return scores
      .map((score) => {
        const story = stories[score.index];
        if (!story) return null;

        const overallScore =
          score.relevance_score * 0.35 +
          score.urgency_score * 0.35 +
          score.audience_fit_score * 0.3;

        return {
          title: story.title,
          link: story.link,
          source: story.source,
          pubDate: story.pubDate,
          relevanceScore: score.relevance_score,
          urgencyScore: score.urgency_score,
          audienceFitScore: score.audience_fit_score,
          overallScore: Math.round(overallScore * 10) / 10,
          summary: score.summary,
          suggestedAngle: score.suggested_angle,
          category: score.category,
        };
      })
      .filter((s): s is ScoredStory => s !== null);
  } catch (error) {
    logger.error(`Claude scoring failed: ${error}`);
    return [];
  }
}
