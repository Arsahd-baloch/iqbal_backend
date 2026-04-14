const pool = require('../../config/db');

async function insertTask({
  campaign_id,
  description,
  start_time,
  end_time,
  created_by
}) {

  const result = await pool.query(
    `INSERT INTO tasks
     (campaign_id, description, start_time, end_time, created_by)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id, description, status`,
    [campaign_id, description, start_time || null, end_time || null, created_by]
  );

  return result.rows[0];
}

module.exports = { insertTask };