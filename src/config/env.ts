import { config } from 'dotenv';

config();

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  NODE_ENV: getEnvVar('NODE_ENV', 'development'),
  TELEGRAM_BOT_TOKEN: getEnvVar('TELEGRAM_BOT_TOKEN'),
  TELEGRAM_CHAT_ID: getEnvVar('TELEGRAM_CHAT_ID'),
  MENU_PDF_URL: getEnvVar('MENU_PDF_URL'),
  MENU_SCHEDULE: getEnvVar('MENU_SCHEDULE', '0 12 * * *'),
  DRY_RUN: process.env.DRY_RUN === 'true',
} as const;
