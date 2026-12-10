const express = require('express');
const router = express.Router();
const transportController = require('../controllers/transport.controller');
const authenticateToken = require('../middlewares/auth.middleware');

router.get('/', (req, res, next) => transportController.getTransports(req, res, next));
router.get('/my-bookings', authenticateToken, (req, res, next) => transportController.getMyBookings(req, res, next));
router.get('/:id', (req, res, next) => transportController.getTransportById(req, res, next));
router.post('/book', authenticateToken, (req, res, next) => transportController.bookTransport(req, res, next));

module.exports = router;
