const bookingService = require('../services/booking.service');
const ApiResponse = require('../utils/ApiResponse');
const STATUS_CODES = require('../constants/statusCodes.constant');

class BookingController {
  async create(req, res, next) {
    try {
      const { tour_id, credit_card, notes } = req.body;
      const userId = req.user.id;
      const isSecureMode = req.isSecureMode;

      const result = await bookingService.createBooking({
        userId,
        tourId: tour_id,
        creditCard: credit_card,
        notes,
        isSecureMode
      });

      return ApiResponse.success(res, result, 'Đặt tour du lịch thành công', STATUS_CODES.CREATED);
    } catch (err) {
      next(err);
    }
  }

  async getMyBookings(req, res, next) {
    try {
      const bookings = await bookingService.getMyBookings(req.user.id);
      return ApiResponse.success(res, { count: bookings.length, bookings });
    } catch (err) {
      next(err);
    }
  }

  // [OWASP #4 IDOR]
  async getById(req, res, next) {
    try {
      const bookingId = req.params.id;
      const currentUser = req.user;
      const isSecureMode = req.isSecureMode;

      const result = await bookingService.getBookingById({
        bookingId,
        currentUser,
        isSecureMode
      });

      return ApiResponse.success(res, result);
    } catch (err) {
      next(err);
    }
  }

  // [OWASP #5 CSRF]
  async cancel(req, res, next) {
    try {
      const bookingId = req.params.id;
      const csrfHeader = req.headers['x-requested-with'];
      const isSecureMode = req.isSecureMode;

      const result = await bookingService.cancelBooking({
        bookingId,
        csrfHeader,
        isSecureMode
      });

      return ApiResponse.success(res, result, `Đã hủy vé tour #${bookingId} thành công`);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new BookingController();
