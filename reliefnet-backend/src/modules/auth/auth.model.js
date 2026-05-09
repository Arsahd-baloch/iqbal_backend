const pool = require('../../config/db');

async function createUser({ name, email, password_hash, status }) {
  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, status)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, status, password_hash`,
      [name, email, password_hash, status]
    );

    console.log('USER CREATED:', result.rows[0]);
    return result.rows[0];
  } catch (err) {
    console.error('CREATE USER FAILED:', err.message);
    throw err;
  }
}

async function findUserById(id) {
  const result = await pool.query(
    `SELECT id, email, name, status
     FROM users
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
}


async function findUserByEmail(email) {
  const result = await pool.query
    (
      `SELECT 
        u.id,
        u.email,
        u.password_hash,
        u.status,
        u.is_blocked,
        u.locked_until,
        u.ngo_id,
        r.name AS role
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE u.email = $1
     LIMIT 1`,
      [email]
    );

  return result.rows[0];
}

async function assignRoleToUser(userId, roleId) {
  return await pool.query(
    `INSERT INTO user_roles (user_id, role_id)
     VALUES ($1, $2)`,
    [userId, roleId]
  );
}

async function createBeneficiaryProfile({ user_id, name, address }) {
  return await pool.query(
    `INSERT INTO beneficiaries (user_id, name, address)
     VALUES ($1, $2, $3)`,
    [user_id, name, address || 'Not Provided']
  );
}

async function increaseFailedAttempts(userId) {
  const result = await pool.query(
    `UPDATE users
     SET failed_login_attempts = failed_login_attempts + 1
     WHERE id = $1
     RETURNING failed_login_attempts`,
    [userId]
  );

  return result.rows[0]?.failed_login_attempts || 0;
}

async function resetLoginAttempts(userId) {
  return await pool.query(
    `UPDATE users
     SET failed_login_attempts = 0,
         locked_until = NULL
     WHERE id = $1`,
    [userId]
  );
}



async function blockUser(userId) {
  return await pool.query(
    `UPDATE users
     SET locked_until = NOW() + INTERVAL '15 minutes',
         is_blocked = true
     WHERE id = $1`,
    [userId]
  );
}
async function logSecurityEvent(userId, action) {
  return await pool.query(
    `INSERT INTO security_logs (user_id, action)
     VALUES ($1, $2)`,
    [userId, action]
  );
}

module.exports = {
  createUser,
  findUserByEmail,
  assignRoleToUser,
  createBeneficiaryProfile,
  increaseFailedAttempts,
  resetLoginAttempts,
  blockUser,
  logSecurityEvent,
  findUserById
};