const SECURITY_MODES = {
  SECURE: 'secure',
  VULNERABLE: 'vulnerable',
};

const SECURITY_HEADERS = {
  MODE: 'x-security-mode',
  CSRF: 'x-requested-with',
};

module.exports = {
  SECURITY_MODES,
  SECURITY_HEADERS,
};
