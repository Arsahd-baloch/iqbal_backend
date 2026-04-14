const pool = require('../../config/db');

async function getFailedLoginUsers() {

  const result = await pool.query(`
    SELECT user_id, COUNT(*) as failed_attempts
    FROM login_history
    WHERE success = false
    GROUP BY user_id
    HAVING COUNT(*) >= 5
  `);

  return result.rows;
}

module.exports = { getFailedLoginUsers };