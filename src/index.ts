import { CronJob } from "cron";
import { config, validateConfig } from "./config/index.js";
import { fetchAllFeeds } from "./feeds/parser.js";
import { scoreStories } from "./scoring/scorer.js";
import { sendSlackBrief } from "./delivery/slack.js";
import { sendWhatsAppBrief } from "./delivery/whatsapp.js";
import { isDuplicate, markAsSeen, cleanupOldEntries, getSeenCount } from "./storage/dedup.js";
import { logger } from "./logger.js";

async function runMonitorCycle(): Promise<void> {
  const cycleStart = Date.now();
  logger.info("=== Wire Monitor cycle started ===");

  // Step 1: Fetch all feeds
  const rawStories = await fetchAllFeeds();
  if (rawStories.length === 0) {
    logger.info("No stories fetched, skipping cycle");
    return;
  }

  // Step 2: Deduplicate
  const newStories = rawStories.filter((story) => {
    if (isDuplicate(story.guid)) return false;
    markAsSeen(story.guid);
    return true;
  });

  logger.info(`New stories after dedup: ${newStories.length} (seen cache: ${getSeenCount()})`);

  if (newStories.length === 0) {
    logger.info("No new stories, skipping scoring and delivery");
    return;
  }

  // Step 3: Score with Claude
  const scoredStories = await scoreStories(newStories);

  // Step 4: Filter by minimum thresholds
  const qualifiedStories = scoredStories.filter(
    (s) =>
      s.relevanceScore >= config.agent.minRelevanceScore &&
      s.urgencyScore >= config.agent.minUrgencyScore
  );

  // Step 5: Take top N
  const topStories = qualifiedStories.slice(0, config.agent.topStoriesCount);

  if (topStories.length === 0) {
    logger.info("No stories passed scoring thresholds");
    return;
  }

  logger.info(`Top ${topStories.length} stories ready for delivery:`);
  topStories.forEach((s, i) => {
    logger.info(`  ${i + 1}. [${s.overallScore}] ${s.title} (${s.source})`);
  });

  // Step 6: Deliver via configured channels
  const deliveryResults = await Promise.allSettled([
    sendSlackBrief(topStories),
    sendWhatsAppBrief(topStories),
  ]);

  const delivered = deliveryResults.filter(
    (r) => r.status === "fulfilled" && r.value === true
  ).length;

  // Step 7: Cleanup old dedup entries
  cleanupOldEntries();

  const elapsed = ((Date.now() - cycleStart) / 1000).toFixed(1);
  logger.info(`=== Cycle complete: ${topStories.length} stories, ${delivered} channels, ${elapsed}s ===`);
}

async function main(): Promise<void> {
  logger.info("Wire Monitor Agent starting...");
  validateConfig();

  const runOnce = process.argv.includes("--once");

  if (runOnce) {
    logger.info("Running single cycle (--once mode)");
    await runMonitorCycle();
    process.exit(0);
  }

  // Run immediately on start
  await runMonitorCycle();

  // Schedule recurring runs
  const job = new CronJob(config.agent.cronSchedule, async () => {
    try {
      await runMonitorCycle();
    } catch (error) {
      logger.error(`Cycle failed: ${error}`);
    }
  });

  job.start();
  logger.info(`Scheduled: running every "${config.agent.cronSchedule}"`);
  logger.info("Wire Monitor Agent is running. Press Ctrl+C to stop.");
}

main().catch((error) => {
  logger.error(`Fatal error: ${error}`);
  process.exit(1);
});
