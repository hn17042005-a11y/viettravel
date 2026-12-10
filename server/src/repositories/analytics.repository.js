const { queryAll, queryOne } = require('../config/db');

class AnalyticsRepository {
  _buildBookingWhere({ destinations, status, period } = {}, alias = 'b', tourAlias = 't') {
    const clauses = [];
    const params = [];

    if (destinations && destinations.length > 0) {
      const placeholders = destinations.map(() => '?').join(', ');
      clauses.push(`${tourAlias}.destination IN (${placeholders})`);
      params.push(...destinations);
    }

    if (status && status !== 'ALL') {
      clauses.push(`${alias}.status = ?`);
      params.push(status);
    }

    if (period === 'h1') {
      clauses.push(`CAST(strftime('%m', ${alias}.booking_date) AS INTEGER) <= 6`);
    } else if (period === 'h2') {
      clauses.push(`CAST(strftime('%m', ${alias}.booking_date) AS INTEGER) >= 7`);
    }

    return {
      whereSql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
      andSql: clauses.length > 0 ? `AND ${clauses.join(' AND ')}` : '',
      params
    };
  }

  async getAllDestinations() {
    const rows = await queryAll(`
      SELECT DISTINCT destination
      FROM tours
      WHERE is_secret = 0
      ORDER BY destination ASC
    `);
    return rows.map(r => r.destination);
  }

  async getOverviewKpi(filters = {}) {
    const { whereSql, params } = this._buildBookingWhere(filters, 'b', 't');
    const tourDestClause = filters.destinations && filters.destinations.length > 0
      ? `AND destination IN (${filters.destinations.map(() => '?').join(', ')})`
      : '';
    const tourDestParams = filters.destinations || [];

    const reviewDestClause = filters.destinations && filters.destinations.length > 0
      ? `WHERE t2.destination IN (${filters.destinations.map(() => '?').join(', ')})`
      : '';
    const reviewDestParams = filters.destinations || [];

    return await queryOne(`
      SELECT 
        COUNT(b.id) as total_bookings,
        COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED', 'COMPLETED') THEN t.price ELSE 0 END), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED', 'COMPLETED') THEN 1 ELSE 0 END), 0) as successful_bookings,
        COALESCE(SUM(CASE WHEN b.status = 'CANCELLED' THEN 1 ELSE 0 END), 0) as cancelled_bookings,
        COALESCE(SUM(CASE WHEN b.status = 'PENDING' THEN 1 ELSE 0 END), 0) as pending_bookings,
        COUNT(DISTINCT b.user_id) as total_customers,
        (SELECT COUNT(*) FROM tours WHERE is_secret = 0 ${tourDestClause}) as active_tours,
        (SELECT ROUND(AVG(r.rating), 1) FROM reviews r JOIN tours t2 ON r.tour_id = t2.id ${reviewDestClause}) as average_rating
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      ${whereSql}
    `, [...tourDestParams, ...reviewDestParams, ...params]);
  }

  async getTransportKpi(filters = {}) {
    const clauses = [];
    const params = [];

    if (filters.destinations && filters.destinations.length > 0) {
      const likeParts = filters.destinations.map(() => `t.destination LIKE ?`);
      clauses.push(`(${likeParts.join(' OR ')})`);
      params.push(...filters.destinations.map(d => `%${d}%`));
    }

    if (filters.period === 'h1') {
      clauses.push(`CAST(strftime('%m', tb.booking_date) AS INTEGER) <= 6`);
    } else if (filters.period === 'h2') {
      clauses.push(`CAST(strftime('%m', tb.booking_date) AS INTEGER) >= 7`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';

    return await queryOne(`
      SELECT 
        COUNT(tb.id) as total_transport_bookings,
        COALESCE(SUM(CASE WHEN tb.status IN ('CONFIRMED', 'COMPLETED') THEN tb.total_price ELSE 0 END), 0) as transport_revenue,
        (SELECT COUNT(*) FROM transports) as total_routes
      FROM transport_bookings tb
      JOIN transports t ON tb.transport_id = t.id
      ${whereSql}
    `, params);
  }

  async getTransportTypeBreakdown(filters = {}) {
    const clauses = [];
    const params = [];

    if (filters.destinations && filters.destinations.length > 0) {
      const likeParts = filters.destinations.map(() => `t.destination LIKE ?`);
      clauses.push(`(${likeParts.join(' OR ')})`);
      params.push(...filters.destinations.map(d => `%${d}%`));
    }

    if (filters.period === 'h1') {
      clauses.push(`CAST(strftime('%m', tb.booking_date) AS INTEGER) <= 6`);
    } else if (filters.period === 'h2') {
      clauses.push(`CAST(strftime('%m', tb.booking_date) AS INTEGER) >= 7`);
    }

    const onClause = clauses.length > 0 ? `AND ${clauses.join(' AND ')}` : '';

    return await queryAll(`
      SELECT 
        t.type,
        COUNT(tb.id) as booking_count,
        COALESCE(SUM(CASE WHEN tb.status IN ('CONFIRMED', 'COMPLETED') THEN tb.total_price ELSE 0 END), 0) as total_revenue
      FROM transports t
      LEFT JOIN transport_bookings tb ON t.id = tb.transport_id ${onClause}
      GROUP BY t.type
    `, params);
  }

  async getMonthlyRevenueTrend(filters = {}) {
    const { whereSql, params } = this._buildBookingWhere(filters, 'b', 't');
    return await queryAll(`
      SELECT 
        strftime('%Y-%m', b.booking_date) as month_key,
        COUNT(b.id) as total_bookings,
        COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED', 'COMPLETED') THEN t.price ELSE 0 END), 0) as revenue,
        COALESCE(SUM(CASE WHEN b.status = 'CANCELLED' THEN t.price ELSE 0 END), 0) as lost_revenue
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      ${whereSql}
      GROUP BY strftime('%Y-%m', b.booking_date)
      ORDER BY month_key ASC
    `, params);
  }

  async getTopTours(limit = 6, filters = {}) {
    const tourClauses = ['t.is_secret = 0'];
    const tourParams = [];

    if (filters.destinations && filters.destinations.length > 0) {
      const placeholders = filters.destinations.map(() => '?').join(', ');
      tourClauses.push(`t.destination IN (${placeholders})`);
      tourParams.push(...filters.destinations);
    }

    const bookingJoinClauses = [];
    const bookingParams = [];
    if (filters.status && filters.status !== 'ALL') {
      bookingJoinClauses.push(`b.status = ?`);
      bookingParams.push(filters.status);
    }
    if (filters.period === 'h1') {
      bookingJoinClauses.push(`CAST(strftime('%m', b.booking_date) AS INTEGER) <= 6`);
    } else if (filters.period === 'h2') {
      bookingJoinClauses.push(`CAST(strftime('%m', b.booking_date) AS INTEGER) >= 7`);
    }

    const joinExtra = bookingJoinClauses.length > 0 ? `AND ${bookingJoinClauses.join(' AND ')}` : '';

    return await queryAll(`
      SELECT 
        t.id,
        t.title,
        t.destination,
        t.price,
        COUNT(b.id) as booking_count,
        COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED', 'COMPLETED') THEN t.price ELSE 0 END), 0) as total_revenue,
        COALESCE(ROUND(AVG(r.rating), 1), 5.0) as avg_rating
      FROM tours t
      LEFT JOIN bookings b ON t.id = b.tour_id ${joinExtra}
      LEFT JOIN reviews r ON t.id = r.tour_id
      WHERE ${tourClauses.join(' AND ')}
      GROUP BY t.id
      ORDER BY booking_count DESC, total_revenue DESC
      LIMIT ?
    `, [...bookingParams, ...tourParams, limit]);
  }

  async getDestinationDistribution(filters = {}) {
    const { andSql, params } = this._buildBookingWhere(filters, 'b', 't');
    return await queryAll(`
      SELECT 
        t.destination,
        COUNT(b.id) as booking_count,
        COALESCE(SUM(CASE WHEN b.status IN ('CONFIRMED', 'COMPLETED') THEN t.price ELSE 0 END), 0) as revenue
      FROM tours t
      JOIN bookings b ON t.id = b.tour_id
      WHERE t.is_secret = 0 ${andSql}
      GROUP BY t.destination
      ORDER BY booking_count DESC
    `, params);
  }

  async getStatusDistribution(filters = {}) {
    const { whereSql, params } = this._buildBookingWhere(filters, 'b', 't');
    return await queryAll(`
      SELECT 
        b.status,
        COUNT(*) as count
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      ${whereSql}
      GROUP BY b.status
      ORDER BY count DESC
    `, params);
  }

  async getRatingDistribution(filters = {}) {
    const destClause = filters.destinations && filters.destinations.length > 0
      ? `WHERE t.destination IN (${filters.destinations.map(() => '?').join(', ')})`
      : '';
    const params = filters.destinations || [];

    return await queryAll(`
      SELECT 
        r.rating,
        COUNT(*) as count
      FROM reviews r
      JOIN tours t ON r.tour_id = t.id
      ${destClause}
      GROUP BY r.rating
      ORDER BY r.rating DESC
    `, params);
  }
}

module.exports = new AnalyticsRepository();
