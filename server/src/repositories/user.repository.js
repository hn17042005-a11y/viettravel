const { queryOne, queryAll, run } = require('../config/db');

class UserRepository {
  async findByUsername(username) {
    return await queryOne('SELECT * FROM users WHERE username = ?', [username]);
  }

  async findById(id) {
    return await queryOne(
      'SELECT id, username, full_name, role, passport_number, phone, created_at FROM users WHERE id = ?',
      [id]
    );
  }

  async create({ username, password_hash, password_plain, full_name, role = 'customer', passport_number, phone }) {
    const result = await run(`
      INSERT INTO users (username, password_hash, password_plain, full_name, role, passport_number, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [username, password_hash, password_plain, full_name, role, passport_number, phone]);
    return result.lastID;
  }
}

module.exports = new UserRepository();
