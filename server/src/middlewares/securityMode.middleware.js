const { SECURITY_MODES } = require('../constants/security.constant');
const securitySettings = require('../services/securitySettings.service');

// The security mode is a server-wide setting controlled by the admin
// (see PUT /api/v1/admin/security-mode). Client-supplied headers/query params are ignored,
// so every user and every browser runs under the same mode.
const securityModeMiddleware = (req, res, next) => {
  const mode = securitySettings.getMode();
  req.isSecureMode = mode === SECURITY_MODES.SECURE;
  req.securityMode = mode;

  res.setHeader('X-Security-Mode', req.securityMode);
  next();
};

module.exports = securityModeMiddleware;
