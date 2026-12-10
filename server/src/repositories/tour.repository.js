const { queryAll, queryOne, run } = require('../config/db');

class TourRepository {
  async findAllPublic() {
    return await queryAll('SELECT * FROM tours WHERE is_secret = 0 ORDER BY id DESC');
  }

  async findById(id) {
    return await queryOne('SELECT * FROM tours WHERE id = ?', [id]);
  }

  // [OWASP #1 SQLi Vulnerable Path]: String concatenation
  async searchVulnerable(searchTerm) {
    const rawSql = `
      SELECT id, title, destination, price, duration, description, image_url, is_secret, created_at 
      FROM tours 
      WHERE is_secret = 0 AND title LIKE '%${searchTerm}%'
    `;
    const tours = await queryAll(rawSql);
    return { tours, executedSql: rawSql };
  }

  // [OWASP #1 SQLi Secure Defense Path]: Parameterized query
  async searchSecure(searchTerm) {
    const sql = `
      SELECT id, title, destination, price, duration, description, image_url, is_secret, created_at 
      FROM tours 
      WHERE is_secret = 0 AND (title LIKE ? OR destination LIKE ?)
    `;
    const term = `%${searchTerm}%`;
    const tours = await queryAll(sql, [term, term]);
    return {
      tours,
      executedSql: 'SELECT ... FROM tours WHERE is_secret = 0 AND (title LIKE ? OR destination LIKE ?)'
    };
  }

  async create({ title, destination, price, duration, description, image_url, is_secret = 0 }) {
    const result = await run(`
      INSERT INTO tours (title, destination, price, duration, description, image_url, is_secret)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [title, destination, price, duration, description, image_url, is_secret]);
    return result.lastID;
  }

  async updateById(id, { title, destination, price, duration, description, image_url, is_secret = 0 }) {
    const result = await run(`
      UPDATE tours 
      SET title = ?, destination = ?, price = ?, duration = ?, description = ?, image_url = ?, is_secret = ?
      WHERE id = ?
    `, [title, destination, price, duration, description, image_url, is_secret, id]);
    return result.changes > 0;
  }

  async deleteById(id) {
    const result = await run('DELETE FROM tours WHERE id = ?', [id]);
    return result.changes > 0;
  }
}

module.exports = new TourRepository();
