const { queryAll, queryOne, run } = require('../config/db');

class BookingRepository {
  async create({ userId, tourId, creditCard, notes }) {
    const result = await run(`
      INSERT INTO bookings (user_id, tour_id, status, credit_card, notes)
      VALUES (?, ?, 'CONFIRMED', ?, ?)
    `, [userId, tourId, creditCard, notes || '']);
    return result.lastID;
  }

  async findByUserId(userId) {
    return await queryAll(`
      SELECT b.id, b.tour_id, b.status, b.credit_card, b.notes, b.booking_date,
             t.title as tour_title, t.destination, t.price, t.duration, t.image_url
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      WHERE b.user_id = ?
      ORDER BY b.id DESC
    `, [userId]);
  }

  async findByIdWithDetails(bookingId) {
    return await queryOne(`
      SELECT b.id, b.user_id, b.tour_id, b.status, b.credit_card, b.notes, b.booking_date,
             t.title as tour_title, t.destination, t.price,
             u.full_name as customer_name, u.passport_number, u.phone
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      JOIN users u ON b.user_id = u.id
      WHERE b.id = ?
    `, [bookingId]);
  }

  async updateStatus(bookingId, status) {
    const result = await run(`UPDATE bookings SET status = ? WHERE id = ?`, [status, bookingId]);
    return result.changes > 0;
  }
}

module.exports = new BookingRepository();
