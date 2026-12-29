'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');

// Load .env from backend/.env first, then project root .env
const backendEnvPath = path.resolve(__dirname, '../../.env');
const rootEnvPath = path.resolve(__dirname, '../../../.env');
if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
}
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath, override: false });
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../../data');

fs.mkdirSync(DATA_DIR, { recursive: true });

const SECRETS_FILE = path.join(DATA_DIR, '.secrets.json');

function loadOrCreateLocalSecrets() {
  let stored = {};
  try {
    if (fs.existsSync(SECRETS_FILE)) {
      stored = JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf8'));
    }
  } catch (e) {}

  let changed = false;
  if (!stored.jwtSecret) {
    stored.jwtSecret = crypto.randomBytes(32).toString('hex');
    changed = true;
  }
  if (!stored.encKeyHex) {
    stored.encKeyHex = crypto.randomBytes(32).toString('hex');
    changed = true;
  }
  if (changed) {
    try {
      fs.writeFileSync(SECRETS_FILE, JSON.stringify(stored, null, 2), { mode: 0o600 });
    } catch (e) {}
  }
  return stored;
}

const localSecrets = (!process.env.JWT_SECRET || !process.env.DATA_ENCRYPTION_KEY)
  ? loadOrCreateLocalSecrets()
  : {};

const corsOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const jwtExpiryDays = parseFloat(process.env.JWT_EXPIRY_DAYS || '7');
const defaultJwtTtlMs = Number.isFinite(jwtExpiryDays) && jwtExpiryDays > 0
  ? Math.round(jwtExpiryDays * 24 * 60 * 60 * 1000)
  : 7 * 24 * 60 * 60 * 1000;

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '8080', 10),
  host: process.env.HOST || '0.0.0.0',
  tz: process.env.TZ || 'Asia/Ho_Chi_Minh',

  // MySQL / TiDB Cloud configuration from .env
  db: {
    host: (process.env.DB_HOST || '').trim(),
    port: parseInt(process.env.DB_PORT || '4000', 10),
    name: (process.env.DB_NAME || 'peer_safe').trim().replace(/[^a-zA-Z0-9_]/g, ''),
    user: (process.env.DB_USER || '').trim(),
    pass: process.env.DB_PASS || '',
    sslMode: (process.env.DB_SSL || 'VerifyFull').trim()
  },
  dataDir: DATA_DIR,

  // Security & encryption
  jwtSecret: process.env.JWT_SECRET || localSecrets.jwtSecret,
  jwtTtlMs: parseInt(process.env.JWT_TTL_MS || String(defaultJwtTtlMs), 10),
  encryptionKey: crypto
    .createHash('sha256')
    .update(process.env.DATA_ENCRYPTION_KEY || localSecrets.encKeyHex)
    .digest(),

  // Accounts & Tier 2 codes
  adminAccounts: [
    {
      user: (process.env.ADMIN_USER || 'admin').toLowerCase(),
      pass: process.env.ADMIN_PASS,
      role: 'Tổ Tư Vấn Tâm Lý Học Đường'
    },
    {
      user: (process.env.GVCN_USER || 'gvcn').toLowerCase(),
      pass: process.env.GVCN_PASS,
      role: 'Giáo Viên Chủ Nhiệm / BGH'
    }
  ].filter((account) => account.pass && account.pass.trim()),
  ambassadorCodes: (process.env.AMBASSADOR_CODES || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean),

  // CORS & Frontend serving
  corsOrigins,
  serveFrontend: process.env.SERVE_FRONTEND !== 'false',
  frontendDir: path.resolve(__dirname, '../../../frontend'),
  publicUrl: (process.env.PUBLIC_URL || '').replace(/\/+$/, '')
};

module.exports = env;
