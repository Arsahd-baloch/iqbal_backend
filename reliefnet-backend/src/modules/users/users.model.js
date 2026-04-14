const pool = require('../../config/db');

async function insertUser({ name, email, password_hash }) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, status)
     VALUES ($1, $2, $3, 'pending')
     RETURNING id, name, email, status`,
    [name, email, password_hash]
  );
  return result.rows[0];
}

async function getUserByEmail(email) {
  const result = await pool.query(
    `SELECT * FROM users WHERE email=$1 AND deleted_at IS NULL`,
    [email]
  );
  return result.rows[0];
}

module.exports = { insertUser, getUserByEmail };


