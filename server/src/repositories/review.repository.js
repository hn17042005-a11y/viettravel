const { queryAll, run } = require('../config/db');

class ReviewRepository {
  async findByTourId(tourId) {
    return await queryAll(`
      SELECT id, tour_id, user_id, author_name, rating, comment, created_at 
      FROM reviews 
      WHERE tour_id = ? 
      ORDER BY id DESC
    `, [tourId]);
  }

  async create({ tourId, userId = 1, authorName, rating = 5, comment }) {
    const result = await run(`
      INSERT INTO reviews (tour_id, user_id, author_name, rating, comment)
      VALUES (?, ?, ?, ?, ?)
    `, [tourId, userId, authorName, rating, comment]);
    return result.lastID;
  }
}

module.exports = new ReviewRepository();
