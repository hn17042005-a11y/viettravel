const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authenticateToken = require('../middlewares/auth.middleware');
const { conditionalRateLimiter } = require('../middlewares/rateLimiter.middleware');

router.post('/login', conditionalRateLimiter, (req, res, next) => authController.login(req, res, next));
router.post('/register', conditionalRateLimiter, (req, res, next) => authController.register(req, res, next));
router.get('/profile', authenticateToken, (req, res, next) => authController.getProfile(req, res, next));

module.exports = router;
