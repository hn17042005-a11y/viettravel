export const SECURITY_MODES = {
  SECURE: 'secure',
  VULNERABLE: 'vulnerable',
};

export const SECURITY_HEADERS = {
  MODE: 'x-security-mode',
  CSRF: 'x-requested-with',
};

// Window event fired whenever a server response reports the current security mode
export const SECURITY_MODE_EVENT = 'viettravel:security-mode';
