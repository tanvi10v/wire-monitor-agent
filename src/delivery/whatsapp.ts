import { config } from "../config/index.js";
import { ScoredStory } from "../scoring/types.js";
import { formatWhatsAppBrief } from "./formatter.js";
import { logger } from "../logger.js";

export async function sendWhatsAppBrief(stories: ScoredStory[]): Promise<boolean> {
  if (!config.whatsapp.accessToken || !config.whatsapp.apiUrl) {
    logger.info("WhatsApp not configured, skipping");
    return false;
  }

  const message = formatWhatsAppBrief(stories);
  let success = true;

  for (const phoneNumber of config.whatsapp.recipientNumbers) {
    try {
      const response = await fetch(config.whatsapp.apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.whatsapp.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phoneNumber,
          type: "text",
          text: { body: message },
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        logger.error(`WhatsApp delivery failed for ${phoneNumber}: ${response.status} ${errorBody}`);
        success = false;
      } else {
        logger.info(`WhatsApp brief sent to ${phoneNumber}`);
      }
    } catch (error) {
      logger.error(`WhatsApp delivery error for ${phoneNumber}: ${error}`);
      success = false;
    }
  }

  return success;
}
