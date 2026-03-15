import axios from 'axios';
import pdfParse from 'pdf-parse';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { extractAllPopUps } from './menuParser.js';
import { PopUpItem } from '../types/menu.js';
import fs from 'fs/promises';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), 'data', 'cache');
const POPUP_CACHE_FILE = path.join(CACHE_DIR, 'popups.json');

async function fetchAndParsePDF(): Promise<Record<string, PopUpItem>> {
  logger.info('Fetching menu PDF from URL...');

  const response = await axios.get(env.MENU_PDF_URL, {
    responseType: 'arraybuffer',
    timeout: 30000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; LunchMenuBot/1.0)',
    },
  });

  logger.info('Parsing PDF content...');
  const data = await pdfParse(Buffer.from(response.data));
  return extractAllPopUps(data.text);
}

export async function getWeeklyPopUps(): Promise<
  Record<string, PopUpItem>
> {
  try {
    const popUps = await fetchAndParsePDF();

    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(
      POPUP_CACHE_FILE,
      JSON.stringify(popUps, null, 2),
      'utf-8',
    );

    logger.info('Pop-ups cached to', POPUP_CACHE_FILE);
    return popUps;
  } catch (error) {
    logger.error('Failed to fetch fresh menu, trying cache...');

    try {
      const cached = await fs.readFile(POPUP_CACHE_FILE, 'utf-8');
      logger.info('Using cached pop-ups');
      return JSON.parse(cached) as Record<string, PopUpItem>;
    } catch {
      logger.error('No cached pop-ups available');
      throw error;
    }
  }
}
