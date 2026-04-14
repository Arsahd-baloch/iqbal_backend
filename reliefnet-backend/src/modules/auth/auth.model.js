const pool = require('../../config/db');

async function createUser(userData) {

  const result = await pool.query(
    `INSERT INTO users(name, email, password_hash, status)
     VALUES($1, $2, $3, 'active')
     RETURNING id, name, email`,
    [userData.name, userData.email, userData.password_hash]
  );

  return result.rows[0];
}


async function findUserByEmail(email) {

  const result = await pool.query(
    `SELECT u.id, u.email, u.password_hash, r.name as role
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE u.email = $1 AND u.deleted_at IS NULL`,
    [email]
  );

  return result.rows[0];
}

async function increaseFailedAttempts(userId) {

  const result = await pool.query(
    `UPDATE users
     SET failed_login_attempts = failed_login_attempts + 1
     WHERE id = $1
     RETURNING failed_login_attempts`,
    [userId]
  );

  return result.rows[0].failed_login_attempts;
}

async function blockUser(userId) {

  await pool.query(
    `UPDATE users
     SET is_blocked = true
     WHERE id = $1`,
    [userId]
  );
}

async function logSecurityEvent(userId, action) {

  await pool.query(
    `INSERT INTO security_logs(user_id, action)
     VALUES($1, $2)`,
    [userId, action]
  );
}

module.exports = {
  increaseFailedAttempts,
  blockUser,
  logSecurityEvent,
  createUser ,
  findUserByEmail
};