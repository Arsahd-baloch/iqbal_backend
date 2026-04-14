const pool = require('../../config/db');

async function insertRole({ name, description }) {
  const result = await pool.query(
    `INSERT INTO roles (name, description) VALUES ($1, $2)
     RETURNING id, name, description`,
    [name, description]
  );
  return result.rows[0];
}

async function insertUserRole({ user_id, role_id }) {
  const result = await pool.query(
    `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)
     RETURNING user_id, role_id`,
    [user_id, role_id]
  );
  return result.rows[0];
}

module.exports = { insertRole, insertUserRole };