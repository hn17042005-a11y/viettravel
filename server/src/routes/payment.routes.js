const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');

// SePay server-to-server webhook (authenticated via Authorization: Apikey <SEPAY_WEBHOOK_API_KEY>)
router.post('/sepay-webhook', (req, res, next) => paymentController.sepayWebhook(req, res, next));

module.exports = router;
