import { config } from "../config/index.js";
import { logger } from "../logger.js";

interface SeenEntry {
  guid: string;
  seenAt: number;
}

// In-memory deduplication store. For production, swap with Redis.
const seenStories = new Map<string, number>();

export function isDuplicate(guid: string): boolean {
  return seenStories.has(guid);
}

export function markAsSeen(guid: string): void {
  seenStories.set(guid, Date.now());
}

export function cleanupOldEntries(): void {
  const cutoff = Date.now() - config.agent.dedupWindowHours * 60 * 60 * 1000;
  let removed = 0;

  for (const [guid, seenAt] of seenStories) {
    if (seenAt < cutoff) {
      seenStories.delete(guid);
      removed++;
    }
  }

  if (removed > 0) {
    logger.info(`Dedup cleanup: removed ${removed} old entries. Active: ${seenStories.size}`);
  }
}

export function getSeenCount(): number {
  return seenStories.size;
}
