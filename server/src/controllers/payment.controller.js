const bookingService = require('../services/booking.service');

class PaymentController {
  async sepayWebhook(req, res, next) {
    try {
      const result = await bookingService.handleSepayWebhook({
        authHeader: req.headers['authorization'],
        payload: req.body,
        isSecureMode: req.isSecureMode,
      });

      // SePay expects HTTP 200 with { success: true }
      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new PaymentController();
