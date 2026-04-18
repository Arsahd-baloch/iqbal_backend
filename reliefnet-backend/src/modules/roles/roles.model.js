const pool = require('../../config/db');

async function getRoleIdByName(name) {

  if (!name) {
  throw new Error('Role name is required');
}
 
  const result = await pool.query(
    `SELECT id FROM roles WHERE LOWER(name) = LOWER($1)`,
    [name.trim()]
  );

  console.log("ROLE INPUT:", name);
  console.log("ROLE RESULT:", result.rows);

  return result.rows[0]?.id || null;
}

async function insertRole({ name, description }) {
  const result = await pool.query(
    `INSERT INTO roles (name, description)
     VALUES ($1, $2)
     RETURNING id, name`,
    [name, description]
  );

  return result.rows[0];
}

async function getUserRole(userId) {
  const result = await pool.query(
    `SELECT r.name
     FROM roles r
     JOIN user_roles ur ON ur.role_id = r.id
     WHERE ur.user_id = $1
       AND r.deleted_at IS NULL
     LIMIT 1`,
    [userId]
  );

  return result.rows[0]?.name || null;
}

module.exports = {
  insertRole,
  getRoleIdByName,
  getUserRole
};