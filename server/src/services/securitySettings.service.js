const { exec, queryOne, run } = require('../config/db');
const { SECURITY_MODES } = require('../constants/security.constant');
const logger = require('../utils/logger');

const SETTING_KEY = 'security_mode';

// Global security mode for the whole system.
// Stored in the `settings` table (survives restarts and is NOT dropped by seed.js),
// cached in memory so the per-request middleware stays synchronous.
class SecuritySettingsService {
  constructor() {
    this.currentMode = SECURITY_MODES.VULNERABLE;
  }

  async init() {
    await exec(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const row = await queryOne('SELECT value FROM settings WHERE key = ?', [SETTING_KEY]);
    if (row && Object.values(SECURITY_MODES).includes(row.value)) {
      this.currentMode = row.value;
    } else {
      await run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [SETTING_KEY, this.currentMode]);
    }

    logger.info(`Security mode loaded: ${this.currentMode.toUpperCase()}`);
  }

  getMode() {
    return this.currentMode;
  }

  isSecure() {
    return this.currentMode === SECURITY_MODES.SECURE;
  }

  async setMode(mode) {
    if (!Object.values(SECURITY_MODES).includes(mode)) {
      throw new Error(`Invalid security mode: ${mode}`);
    }
    await run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [SETTING_KEY, mode]);
    this.currentMode = mode;
    return this.currentMode;
  }
}

module.exports = new SecuritySettingsService();
