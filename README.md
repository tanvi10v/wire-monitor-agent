# Wire Monitor Agent

Autonomous agent that continuously watches wire feeds (ANI, PTI, Reuters) and competitor news sources, scores each story using Claude AI on relevance, urgency, and audience fit, and delivers a curated brief of the top stories to editors every 30 minutes via Slack or WhatsApp.

## How It Works

```
RSS Feeds (ANI, PTI, Reuters, NDTV, etc.)
        │
        ▼
  ┌─────────────┐
  │  Fetch &     │  Every 30 minutes
  │  Deduplicate │
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │  Claude AI   │  Scores each story on:
  │  Scoring     │  - Relevance (1-10)
  │              │  - Urgency (1-10)
  │              │  - Audience Fit (1-10)
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │  Top 5       │  + One-line summary
  │  Stories     │  + Suggested editorial angle
  └──────┬──────┘
         │
    ┌────┴────┐
    ▼         ▼
  Slack   WhatsApp
```

## Quick Start

```bash
# Clone
git clone https://github.com/tanvi10v/wire-monitor-agent.git
cd wire-monitor-agent

# Install
npm install

# Configure
cp .env.example .env
# Edit .env with your API keys

# Run once (test)
npm run run-once

# Run continuously (every 30 min)
npm run dev
```

## Configuration

Copy `.env.example` to `.env` and set:

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Claude API key for story scoring |
| `SLACK_WEBHOOK_URL` | Yes* | Slack incoming webhook URL |
| `WHATSAPP_API_URL` | Yes* | WhatsApp Business API endpoint |
| `WHATSAPP_ACCESS_TOKEN` | Yes* | WhatsApp API token |
| `WHATSAPP_RECIPIENT_NUMBERS` | Yes* | Comma-separated phone numbers |
| `CRON_SCHEDULE` | No | Cron expression (default: every 30 min) |
| `TOP_STORIES_COUNT` | No | Stories per brief (default: 5) |
| `AUDIENCE_PROFILE` | No | Describe your readership for better scoring |

*At least one delivery channel (Slack or WhatsApp) is required.

## Feed Sources

Pre-configured sources in `src/feeds/sources.ts`:

**Wire Agencies:** PTI, ANI, Reuters
**Competitors:** NDTV, The Hindu, Indian Express, Hindustan Times

Add or remove sources by editing the `feedSources` array.

## Commands

```bash
npm run dev        # Watch mode with hot reload
npm run run-once   # Single cycle (fetch → score → deliver)
npm run build      # Compile TypeScript
npm start          # Run compiled version
```

## Docker

```bash
docker build -t wire-monitor-agent .
docker run --env-file .env wire-monitor-agent
```

## Architecture

```
src/
├── index.ts              # Entry point, scheduler, orchestration loop
├── logger.ts             # Winston logger
├── config/
│   └── index.ts          # Environment config + validation
├── feeds/
│   ├── types.ts          # FeedSource, RawStory types
│   ├── sources.ts        # Feed URL definitions
│   └── parser.ts         # RSS fetch + normalize
├── scoring/
│   ├── types.ts          # ScoredStory type
│   └── scorer.ts         # Claude-based scoring engine
├── delivery/
│   ├── formatter.ts      # Slack blocks + WhatsApp text formatting
│   ├── slack.ts          # Slack webhook delivery
│   └── whatsapp.ts       # WhatsApp Business API delivery
└── storage/
    └── dedup.ts          # In-memory deduplication (swap for Redis in prod)
```

## Linear Issue

[TAN-6: Create Autonomous Agent | The Wire Monitor](https://linear.app/tanviaiexp/issue/TAN-6/create-autonomous-agent-the-wire-monitor)
