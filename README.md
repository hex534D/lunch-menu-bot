# Lunch Menu Bot

A Telegram bot that automatically fetches the daily pop-up lunch menu from a PDF and sends it to a Telegram chat at noon on weekdays.

## How it works

1. Fetches the weekly menu PDF from the configured URL
2. Parses the "POP UPS" section and extracts today's items
3. Formats the menu with emojis, pricing, toppings, and vegetarian flags
4. Sends the message to a Telegram chat

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Yes | — | Bot token from [@BotFather](https://t.me/BotFather) |
| `TELEGRAM_CHAT_ID` | Yes | — | Chat/user ID to send the menu to |
| `MENU_PDF_URL` | Yes | — | URL of the weekly menu PDF |
| `MENU_SCHEDULE` | No | `0 12 * * *` | Cron schedule (used for local dev only) |
| `NODE_ENV` | No | `development` | Set to `production` for Railway |
| `DRY_RUN` | No | `false` | Log the message without sending it |

## Local Development

```bash
# Install dependencies
pnpm install

# Copy and fill in env vars
cp .env.development .env

# Run with hot reload
pnpm dev

# Test parsing and preview the Telegram message
pnpm test

# Run the job once and exit
pnpm start:once
```

## Deploy to Railway

This bot is optimized for Railway's cron job feature — the container only runs for a few seconds at noon on weekdays instead of staying alive 24/7, keeping costs well under $1/month.

### 1. Create a new Railway project

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and initialize
railway login
railway init
```

### 2. Set environment variables

In the Railway dashboard under **Variables**, add:

```
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
MENU_PDF_URL=https://...
NODE_ENV=production
```

### 3. Deploy

```bash
railway up
```

Railway will detect `railway.toml` and automatically configure the service as a cron job running at **12:00 PM UTC, Monday–Friday**. To change the schedule, edit `cronSchedule` in [railway.toml](railway.toml).

> **Cost estimate:** ~30 seconds × 22 weekdays/month at 128 MB RAM = less than $0.01/month.

## Project Structure

```
src/
  config/env.ts        # Environment variable validation
  jobs/dailyMenu.ts    # Orchestrates fetch → parse → send
  services/
    pdfService.ts      # Fetches PDF and extracts pop-up items
    menuParser.ts      # Parses PDF text and formats for Telegram
    telegram.ts        # Telegram Bot API wrapper
  types/menu.ts        # TypeScript interfaces
  utils/logger.ts      # Color-coded logger
  index.ts             # Local dev entry point (runs with node-cron)
  run-once.ts          # Production entry point (runs once and exits)
scripts/
  test-menu.ts         # Interactive test script
```
