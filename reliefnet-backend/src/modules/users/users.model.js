const pool = require('../../config/db');

async function findAllUsers() {
  const res = await pool.query(`
    SELECT id, name, email, status, created_at
    FROM users
    WHERE deleted_at IS NULL
  `);
  return res.rows;
}

async function findUserById(id) {
  const res = await pool.query(`
SELECT id, name, email, status, is_blocked, created_at
FROM users
WHERE id = $1 AND deleted_at IS NULL
  `, [id]);

  return res.rows[0];
}

async function updateUser(id, data) {
  const res = await pool.query(`
    UPDATE users
    SET name = COALESCE($1, name),
        email = COALESCE($2, email),
        updated_at = NOW()
    WHERE id = $3 AND deleted_at IS NULL
    RETURNING id, name, email, status
  `, [data.name, data.email, id]);

  return res.rows[0];
}

async function softDeleteUser(id) {
  const res = await pool.query(`
    UPDATE users
    SET deleted_at = NOW()
    WHERE id = $1 AND deleted_at IS NULL
    RETURNING id
  `, [id]);

  return res.rows[0];
}

async function updateUserStatus(id, status) {
  const res = await pool.query(`
    UPDATE users
    SET status = $1,
        updated_at = NOW()
    WHERE id = $2 AND deleted_at IS NULL
    RETURNING id, status, is_blocked, locked_until
  `, [status, id]);

  return res.rows[0];
}

async function blockUser(id) {
  return pool.query(`
    UPDATE users
SET is_blocked = true,
    locked_until = NOW() + INTERVAL '15 minutes',
    updated_at = NOW()
    WHERE id = $1
    RETURNING id, status
  `, [id]);
}
module.exports = {
  blockUser,
  findAllUsers,
  findUserById,
  updateUser,
  softDeleteUser,
  updateUserStatus
};