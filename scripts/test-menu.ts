import { getWeeklyPopUps } from '../src/services/pdfService.js';
import {
  parseDailyMenu,
  formatMenuForTelegram,
  DAY_MAP,
} from '../src/services/menuParser.js';
import { telegram } from '../src/services/telegram.js';
import { logger } from '../src/utils/logger.js';

async function testMenu() {
  logger.info('🧪 Testing menu parser...\n');

  try {
    // Step 1: Fetch and parse PDF → extract all pop-ups
    logger.info('📥 Fetching menu PDF and extracting pop-ups...');
    const weeklyPopUps = await getWeeklyPopUps();
    logger.info(`✅ Extracted pop-ups for ${Object.keys(weeklyPopUps).length} day(s)\n`);

    // Step 2: Show all parsed pop-ups
    logger.info('📋 ALL WEEKLY POP-UPS:');
    logger.info('='.repeat(60));
    for (const [abbrev, item] of Object.entries(weeklyPopUps)) {
      logger.info(`[${abbrev}] ${DAY_MAP[abbrev]}: ${item.name}`);
      if (item.price) logger.info(`   Price: ${item.price}`);
      if (item.description) logger.info(`   ${item.description}`);
      if (item.sides) logger.info(`   Sides: ${item.sides.join(', ')}`);
      if (item.sauces) logger.info(`   Sauces: ${item.sauces.join(', ')}`);
      console.log();
    }
    logger.info('='.repeat(60) + '\n');

    // Step 3: Filter to today's pop-up
    const menu = parseDailyMenu(weeklyPopUps);
    logger.info(`📅 Today is ${menu.dayOfWeek} — found ${menu.popUps.length} pop-up(s)\n`);

    // Step 4: Format for Telegram
    const formatted = formatMenuForTelegram(menu);
    logger.info('💬 TELEGRAM FORMAT:');
    logger.info('='.repeat(60));
    logger.info(formatted);
    logger.info('='.repeat(60) + '\n');

    // Step 5: Ask to send
    const readline = await import('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    rl.question('Send to Telegram? (y/n): ', async (answer) => {
      if (answer.toLowerCase() === 'y') {
        await telegram.sendMessage(formatted);
        logger.info('\n✅ Sent to Telegram!');
      } else {
        logger.info('\n👍 Not sent.');
      }
      rl.close();
      process.exit(0);
    });
  } catch (error) {
    logger.error('\n❌ Test failed:', error);
    process.exit(1);
  }
}

testMenu();
