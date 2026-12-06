import path from 'path';
import rootDir from '../utils/root-dir.js';
import { existsSync } from 'fs';

const envPath = path.join(rootDir, '.env');
if (existsSync(envPath)) process.loadEnvFile(envPath);

export const PORT = process.env.PORT || 3000;
export const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');

export const MONGODB_URI = process.env.MONGODB_URI;
// Demo-only: wipe all collections on every startup (Render free tier spins down after inactivity)
export const RESET_DB_ON_START = process.env.RESET_DB_ON_START === 'true';

export const SESSION_SECRET = process.env.SESSION_SECRET;

export const RESEND_API_KEY = process.env.RESEND_API_KEY;

export const STRIPE_PUBLISHABLE_KEY = process.env.STRIPE_PUBLISHABLE_KEY;
export const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
