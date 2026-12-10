const bookingRepository = require('../repositories/booking.repository');
const ApiError = require('../utils/ApiError');
const { encrypt, decrypt, maskCard } = require('../utils/crypto.util');
const logger = require('../utils/logger');

class BookingService {
  async createBooking({ userId, tourId, creditCard, notes, isSecureMode }) {
    if (!tourId || !creditCard) {
      throw ApiError.badRequest('Vui lòng cung cấp mã tour và số thẻ thanh toán.');
    }

    let storedCard = creditCard;
    if (isSecureMode) {
      // SECURE (OWASP #7): Encrypt with AES-256
      storedCard = 'ENC:' + encrypt(creditCard);
      logger.info(`Credit card encrypted with AES-256 for user #${userId}`);
    } else {
      // VULNERABLE: Plaintext
      logger.security('Insecure Cryptographic Storage', `Plaintext card stored in DB: ${creditCard}`);
    }

    const bookingId = await bookingRepository.create({
      userId,
      tourId,
      creditCard: storedCard,
      notes
    });

    return { bookingId };
  }

  async getMyBookings(userId) {
    return await bookingRepository.findByUserId(userId);
  }

  // [OWASP #4 IDOR Demonstration]
  async getBookingById({ bookingId, currentUser, isSecureMode }) {
    const booking = await bookingRepository.findByIdWithDetails(bookingId);
    if (!booking) {
      throw ApiError.notFound(`Không tìm thấy hóa đơn/vé #${bookingId}`);
    }

    if (isSecureMode) {
      // SECURE MODE: Strictly verify ownership or admin role
      const isOwner = booking.user_id === currentUser.id;
      const isAdmin = currentUser.role === 'admin';

      if (!isOwner && !isAdmin) {
        logger.security('IDOR Blocked', `User #${currentUser.id} attempted to access Booking #${bookingId} owned by User #${booking.user_id}`);
        throw ApiError.forbidden('Bạn không có quyền xem thông tin vé này.');
      }

      // Decrypt and mask card
      let displayCard = booking.credit_card;
      if (displayCard && displayCard.startsWith('ENC:')) {
        const decrypted = decrypt(displayCard.substring(4));
        displayCard = maskCard(decrypted);
      }

      return {
        mode: 'SECURE',
        isOwner,
        booking: { ...booking, credit_card: displayCard }
      };
    } else {
      // VULNERABLE MODE: No ownership check! Anyone can view anyone's ticket and card
      const isOwner = booking.user_id === currentUser.id;
      if (!isOwner) {
        logger.security('IDOR Exploited', `User #${currentUser.id} viewed Booking #${bookingId} owned by User #${booking.user_id}`);
      }

      return {
        mode: 'VULNERABLE',
        isOwner,
        warning: !isOwner 
          ? `[LỖ HỔNG IDOR]: Bạn (User #${currentUser.id}) đang xem trộm dữ liệu của User #${booking.user_id}!` 
          : 'Vé của bạn.',
        booking
      };
    }
  }

  // [OWASP #5 CSRF Demonstration]
  async cancelBooking({ bookingId, csrfHeader, isSecureMode }) {
    if (isSecureMode) {
      // SECURE: Require custom anti-CSRF header
      if (!csrfHeader || csrfHeader !== 'XMLHttpRequest') {
        logger.security('CSRF Blocked', `Cancellation request missing custom header for booking #${bookingId}`);
        throw ApiError.forbidden('Yêu cầu không hợp lệ. Vui lòng thực hiện lại từ trang VietTravel.');
      }
    }

    const updated = await bookingRepository.updateStatus(bookingId, 'CANCELLED');
    if (!updated) {
      throw ApiError.notFound(`Không tìm thấy vé #${bookingId} để hủy.`);
    }

    logger.info(`Booking #${bookingId} cancelled successfully`);
    return { bookingId, status: 'CANCELLED' };
  }
}

module.exports = new BookingService();
