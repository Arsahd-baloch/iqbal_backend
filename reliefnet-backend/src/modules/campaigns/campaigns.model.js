const pool = require('../../config/db');

async function insertCampaign({
  title,
  description,
  ngo_id,
  created_by,
  donation_type,
  start_date,
  end_date,
  status
}) {
  const result = await pool.query(
    `INSERT INTO campaigns 
      (title, description, ngo_id, created_by, donation_type, start_date, end_date, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id, title, status`,
    [title, description, ngo_id, created_by, donation_type, start_date, end_date, status]
  );
  return result.rows[0];
}

async function selectActiveCampaigns() {
  const result = await pool.query(`SELECT * FROM active_campaigns`);
  return result.rows;
}

module.exports = { insertCampaign, selectActiveCampaigns };