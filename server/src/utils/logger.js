const logger = {
  info: (message, meta = '') => {
    console.log(`[INFO]  [${new Date().toISOString()}] ${message}`, meta ? meta : '');
  },
  warn: (message, meta = '') => {
    console.warn(`[WARN]  [${new Date().toISOString()}] ⚠️  ${message}`, meta ? meta : '');
  },
  error: (message, err = '') => {
    console.error(`[ERROR] [${new Date().toISOString()}] ❌ ${message}`, err ? err : '');
  },
  security: (vulnName, details) => {
    console.log(`\x1b[33m[SECURITY-EVENT] [${vulnName}]\x1b[0m ${details}`);
  }
};

module.exports = logger;
