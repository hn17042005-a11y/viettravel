const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const authenticateToken = require('../middlewares/auth.middleware');

router.post('/', authenticateToken, (req, res, next) => bookingController.create(req, res, next));
router.get('/my-bookings', authenticateToken, (req, res, next) => bookingController.getMyBookings(req, res, next));
router.get('/:id/payment-info', authenticateToken, (req, res, next) => bookingController.getPaymentInfo(req, res, next));
router.get('/:id', authenticateToken, (req, res, next) => bookingController.getById(req, res, next));
router.post('/:id/cancel', authenticateToken, (req, res, next) => bookingController.cancel(req, res, next));

module.exports = router;
