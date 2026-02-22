# CLAUDE.md

## Project Overview

**Wire Monitor Agent** is an autonomous Node.js agent that watches news wire feeds (ANI, PTI, Reuters) and competitor sources, scores stories using Claude AI, and delivers curated briefs to editors via Slack and WhatsApp every 30 minutes.

## Commands

- `npm run dev` — Start in watch mode with hot reload
- `npm run run-once` — Run a single fetch-score-deliver cycle
- `npm run build` — Compile TypeScript to dist/
- `npm start` — Run compiled version

No test framework configured yet.

## Architecture

### Flow

```
Cron trigger (every 30 min)
  → fetchAllFeeds() — RSS parser fetches all configured sources
  → Deduplicate — filter out previously seen stories (in-memory map)
  → scoreStories() — Claude API scores on relevance, urgency, audience fit
  → Filter by thresholds — minimum relevance and urgency scores
  → Take top N — configurable, default 5
  → Deliver — Slack webhook + WhatsApp Business API in parallel
  → Cleanup — remove old dedup entries
```

### Key Files

- **`src/index.ts`** — Entry point, cron scheduler, orchestration loop
- **`src/config/index.ts`** — All env config with validation
- **`src/feeds/sources.ts`** — Feed URL definitions (add/remove sources here)
- **`src/feeds/parser.ts`** — RSS fetcher using rss-parser library
- **`src/scoring/scorer.ts`** — Claude API integration, batched scoring
- **`src/delivery/formatter.ts`** — Slack block kit + WhatsApp text formatting
- **`src/delivery/slack.ts`** — Slack incoming webhook
- **`src/delivery/whatsapp.ts`** — WhatsApp Business API
- **`src/storage/dedup.ts`** — In-memory deduplication store

## Conventions

- ES modules (`"type": "module"` in package.json)
- Named exports throughout
- `.js` extensions in import paths (required for ESM)
- Winston for logging
- Config via environment variables (dotenv)
