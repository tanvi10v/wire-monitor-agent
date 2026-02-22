import { IncomingWebhook } from "@slack/webhook";
import { config } from "../config/index.js";
import { ScoredStory } from "../scoring/types.js";
import { formatSlackBrief } from "./formatter.js";
import { logger } from "../logger.js";

let webhook: IncomingWebhook | null = null;

function getWebhook(): IncomingWebhook | null {
  if (!config.slack.webhookUrl) return null;
  if (!webhook) {
    webhook = new IncomingWebhook(config.slack.webhookUrl);
  }
  return webhook;
}

export async function sendSlackBrief(stories: ScoredStory[]): Promise<boolean> {
  const wh = getWebhook();
  if (!wh) {
    logger.info("Slack not configured, skipping");
    return false;
  }

  try {
    const payload = formatSlackBrief(stories);
    await wh.send(payload);
    logger.info(`Slack brief sent with ${stories.length} stories`);
    return true;
  } catch (error) {
    logger.error(`Slack delivery failed: ${error}`);
    return false;
  }
}
