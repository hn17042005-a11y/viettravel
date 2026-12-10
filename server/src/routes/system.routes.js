const express = require('express');
const router = express.Router();
const systemController = require('../controllers/system.controller');
const labController = require('../controllers/lab.controller');

router.get('/security-mode', (req, res, next) => labController.getSecurityMode(req, res, next));

router.get('/ping-partner', (req, res, next) => systemController.pingPartner(req, res, next));
router.get('/redirect', (req, res, next) => systemController.redirectPartner(req, res, next));
router.get('/trigger-error', (req, res, next) => systemController.triggerCrash(req, res, next));

module.exports = router;
