import { sendDailyMenu } from './jobs/dailyMenu.js';
import { logger } from './utils/logger.js';

async function main() {
  logger.info('Running daily menu job...');
  await sendDailyMenu();
  logger.info('Job complete.');
}

main().catch((error) => {
  logger.error('Job failed:', error);
  process.exit(1);
});
