const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const requireAdmin = require('../middlewares/requireAdmin.middleware');

// Business Analytics API protected for Admin
router.use(requireAdmin);

router.get('/business', (req, res, next) => analyticsController.getBusinessDashboard(req, res, next));

module.exports = router;
