import axios from 'axios';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export class TelegramService {
  private baseUrl: string;

  constructor(
    private botToken: string,
    private chatId: string,
  ) {
    this.baseUrl = `https://api.telegram.org/bot${botToken}`;
  }

  async sendMessage(
    text: string,
    options: { silent?: boolean } = {},
  ): Promise<void> {
    if (env.DRY_RUN) {
      logger.info(
        'DRY RUN - Would send message:',
        text.substring(0, 100) + '...',
      );
      return;
    }

    try {
      await axios.post(`${this.baseUrl}/sendMessage`, {
        chat_id: this.chatId,
        text,
        parse_mode: 'Markdown',
        disable_notification: options.silent || false,
      });

      logger.info('Telegram message sent successfully');
    } catch (error) {
      logger.error('Failed to send Telegram message:', error);
      throw error;
    }
  }
}

export const telegram = new TelegramService(
  env.TELEGRAM_BOT_TOKEN,
  env.TELEGRAM_CHAT_ID,
);
