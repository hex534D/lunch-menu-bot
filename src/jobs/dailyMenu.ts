import { getWeeklyPopUps } from '../services/pdfService.js';
import {
  parseDailyMenu,
  formatMenuForTelegram,
} from '../services/menuParser.js';
import { telegram } from '../services/telegram.js';
import { logger } from '../utils/logger.js';

export async function sendDailyMenu(): Promise<void> {
  logger.info('Starting daily menu job...');

  try {
    const weeklyPopUps = await getWeeklyPopUps();
    const menu = parseDailyMenu(weeklyPopUps);

    logger.info(`Found ${menu.popUps.length} pop-up item(s) for ${menu.dayOfWeek}`);

    const message = formatMenuForTelegram(menu);
    await telegram.sendMessage(message);

    logger.info('Daily menu sent successfully!');
  } catch (error) {
    logger.error('Failed to send daily menu:', error);

    try {
      await telegram.sendMessage(
        "⚠️ Sorry, I couldn't fetch today's pop-up menu. Please check the PDF manually.",
      );
    } catch {
      logger.error('Failed to send error notification');
    }
  }
}
