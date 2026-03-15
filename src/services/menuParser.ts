import { DailyMenu, PopUpItem } from '../types/menu.js';
import { logger } from '../utils/logger.js';

export const DAY_MAP: Record<string, string> = {
  M: 'Monday',
  T: 'Tuesday',
  W: 'Wednesday',
  Th: 'Thursday',
  F: 'Friday',
};

// Reverse: "Monday" -> "M"
const DAY_ABBREV: Record<string, string> = Object.fromEntries(
  Object.entries(DAY_MAP).map(([abbrev, full]) => [full, abbrev]),
);

export function extractAllPopUps(
  text: string,
): Record<string, PopUpItem> {
  const result: Record<string, PopUpItem> = {};

  const popUpStart = text.search(/POP\s*UPS?/i);
  if (popUpStart === -1) {
    logger.error('Could not find POP UP section in menu');
    return result;
  }

  const sectionText = text.substring(popUpStart);
  logger.debug('Pop-up section found:', sectionText.substring(0, 800));

  // Group lines by day marker (M, T, W, Th, F on their own line)
  const lines = sectionText.split('\n');
  const dayBlocks: { day: string; lines: string[] }[] = [];
  let currentDay: string | null = null;
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (DAY_MAP[trimmed] !== undefined) {
      if (currentDay !== null) {
        dayBlocks.push({ day: currentDay, lines: currentLines });
      }
      currentDay = trimmed;
      currentLines = [];
    } else if (currentDay !== null) {
      currentLines.push(trimmed);
    }
  }
  if (currentDay !== null) {
    dayBlocks.push({ day: currentDay, lines: currentLines });
  }

  for (const block of dayBlocks) {
    const item = parseDayBlock(block.day, block.lines);
    if (item) result[block.day] = item;
  }

  return result;
}

function parseDayBlock(
  dayAbbrev: string,
  lines: string[],
): PopUpItem | null {
  const nonEmpty = lines.filter((l) => l.length > 0);
  if (nonEmpty.length === 0) return null;

  const dayName = DAY_MAP[dayAbbrev];
  const fullText = nonEmpty.join(' ');

  // Vendor name is the first line; strip trailing colon-separated options
  const firstLine = nonEmpty[0];
  const vendorName = firstLine.split(':')[0].trim();

  // Extract price — last line matching a price pattern
  let price: string | undefined;
  for (let i = nonEmpty.length - 1; i >= 0; i--) {
    const priceMatches = nonEmpty[i].match(/\d+\.\d+/g);
    if (priceMatches) {
      price = priceMatches.map((p) => `$${p}`).join(' / ');
      break;
    }
  }

  // Toppings, sides, sauces
  const toppings = extractOptions(fullText, ['topping', 'topped with']);
  const sides = extractOptions(fullText, ['side', 'served with']);
  const sauces = extractOptions(fullText, ['sauce', 'aioli', 'dressing']);

  // isVeg: true only if the vendor has no meat proteins at all
  const isVeg =
    !/chicken|pork|beef|lamb|turkey|sausage|bacon|brisket|gyro|salmon/i.test(
      fullText,
    );

  return {
    name: `${dayName} | ${vendorName}`,
    price,
    isVeg,
    description: firstLine,
    toppings: toppings.length > 0 ? toppings : undefined,
    sides: sides.length > 0 ? sides : undefined,
    sauces: sauces.length > 0 ? sauces : undefined,
  };
}

function extractOptions(text: string, keywords: string[]): string[] {
  const options: string[] = [];

  for (const keyword of keywords) {
    const pattern = new RegExp(
      `${keyword}[s]?:?\\s*([^.;\\n]+)`,
      'i',
    );
    const match = text.match(pattern);

    if (match && match[1]) {
      const items = match[1]
        .split(/,|&|and/)
        .map((item) => item.trim())
        .filter((item) => item.length > 2 && item.length < 50);

      options.push(...items);
    }
  }

  return options;
}

export function parseDailyMenu(
  weeklyPopUps: Record<string, PopUpItem>,
): DailyMenu {
  const today = new Date();
  const dayOfWeek = today.toLocaleDateString('en-US', {
    weekday: 'long',
  });
  const date = today.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const abbrev = DAY_ABBREV[dayOfWeek];
  const todayItem = abbrev ? weeklyPopUps[abbrev] : undefined;

  logger.debug(
    `Filtering pop-ups for ${dayOfWeek} (${abbrev ?? 'no match'})`,
  );

  return {
    date,
    dayOfWeek,
    popUps: todayItem ? [todayItem] : [],
  };
}

export function formatMenuForTelegram(menu: DailyMenu): string {
  if (menu.popUps.length === 0) {
    return `🍽️ *Today's Pop-Up*\n📅 ${menu.dayOfWeek}, ${menu.date}\n\n❌ No pop-up menu for today.`;
  }

  let message = `🔥 *Today's Pop-Up*\n`;
  message += `📅 ${menu.dayOfWeek}, ${menu.date}\n\n`;

  menu.popUps.forEach((item) => {
    const vegEmoji = item.isVeg ? '🥬' : '🍖';

    message += `${vegEmoji} *${item.name}*`;
    if (item.price) message += ` - ${item.price}`;
    message += '\n';

    if (item.description) {
      message += `   📋 ${item.description}\n`;
    }

    if (item.toppings && item.toppings.length > 0) {
      message += `   🧄 *Toppings:* ${item.toppings.join(', ')}\n`;
    }

    if (item.sides && item.sides.length > 0) {
      message += `   🍟 *Sides:* ${item.sides.join(', ')}\n`;
    }

    if (item.sauces && item.sauces.length > 0) {
      message += `   🥫 *Sauces:* ${item.sauces.join(', ')}\n`;
    }
  });

  message += `\n🥬 = Vegetarian  |  🍖 = Non-Veg`;

  return message;
}
