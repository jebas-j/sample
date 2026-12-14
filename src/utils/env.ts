import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env explicitly if not already loaded
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  BASE_URL: process.env.BASE_URL || 'http://localhost:3000',
  VALID_USER_EMAIL: process.env.VALID_USER_EMAIL || 'admin@powerconnect.ai',
  VALID_USER_PASSWORD: process.env.VALID_USER_PASSWORD || 'Admin@123456',
  INVALID_USER_EMAIL: process.env.INVALID_USER_EMAIL || 'unregistered.user@powerconnect.ai',
  INVALID_USER_PASSWORD: process.env.INVALID_USER_PASSWORD || 'WrongPassword@999',
  HEADLESS: process.env.HEADLESS !== 'false',
  DEFAULT_TIMEOUT: Number(process.env.DEFAULT_TIMEOUT) || 30000,
};

export function getRequiredEnv(key: keyof typeof env): string {
  const value = env[key];
  if (!value) {
    throw new Error(`[Env Error] Required environment variable '${key}' is not defined in .env file!`);
  }
  return String(value);
}
