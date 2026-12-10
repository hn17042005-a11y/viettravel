const transportRepo = require('../repositories/transport.repository');
const ApiError = require('../utils/ApiError');

class TransportService {
  async getTransports(filters) {
    return await transportRepo.findAll(filters);
  }

  async getTransportById(id) {
    const transport = await transportRepo.findById(id);
    if (!transport) {
      throw ApiError.notFound('Không tìm thấy chuyến đi hoặc phương tiện yêu cầu');
    }
    return transport;
  }

  async bookTransport(userId, bookingData) {
    const { transportId, passengerName, passengerIdCard, seatNumber, creditCard, notes } = bookingData;

    if (!transportId || !passengerName || !seatNumber || !creditCard) {
      throw ApiError.badRequest('Vui lòng điền đầy đủ thông tin: Chuyến đi, Tên hành khách, Ghế ngồi và Thẻ thanh toán.');
    }

    const transport = await transportRepo.findById(transportId);
    if (!transport) {
      throw ApiError.notFound('Phương tiện không tồn tại');
    }

    if (transport.available_seats <= 0) {
      throw ApiError.badRequest('Rất tiếc, chuyến này đã hết ghế trống.');
    }

    const bookingId = await transportRepo.createBooking({
      userId,
      transportId,
      passengerName,
      passengerIdCard,
      seatNumber,
      totalPrice: transport.price,
      creditCard,
      notes
    });

    return await transportRepo.findBookingById(bookingId);
  }

  async getMyTransportBookings(userId) {
    return await transportRepo.findBookingsByUserId(userId);
  }
}

module.exports = new TransportService();
