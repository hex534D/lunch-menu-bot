import cron from 'node-cron';
import { sendDailyMenu } from './jobs/dailyMenu.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

async function main() {
  logger.info('🍽️ Lunch Menu Bot starting...');
  logger.info(`Environment: ${env.NODE_ENV}`);
  logger.info(`Schedule: ${env.MENU_SCHEDULE}`);
  logger.info(`Dry Run: ${env.DRY_RUN}`);

  // Schedule daily menu at specified time (default: 12 PM)
  cron.schedule(env.MENU_SCHEDULE, async () => {
    logger.info('Cron triggered - sending daily menu...');
    await sendDailyMenu();
  });

  logger.info('✅ Cron job scheduled successfully!');
  logger.info('Bot is running and waiting for scheduled time...');
}

main().catch((error) => {
  logger.error('Failed to start bot:', error);
  process.exit(1);
});
