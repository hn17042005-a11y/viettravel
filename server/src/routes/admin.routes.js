const express = require('express');
const router = express.Router();
const labController = require('../controllers/lab.controller');
const requireAdmin = require('../middlewares/requireAdmin.middleware');

// Admin control panel: always protected by the strict admin guard, regardless of security mode
router.use(requireAdmin);

router.get('/security-mode', (req, res, next) => labController.getSecurityMode(req, res, next));
router.put('/security-mode', (req, res, next) => labController.setSecurityMode(req, res, next));
router.get('/security-guide', (req, res, next) => labController.getOwaspGuide(req, res, next));
router.post('/reset-db', (req, res, next) => labController.resetDatabase(req, res, next));

module.exports = router;
