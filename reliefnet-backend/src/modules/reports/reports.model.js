const pool = require('../../config/db');

async function getDonationStats() {

  const total = await pool.query(
    `SELECT COUNT(*) FROM campaign_donations`
  );

  const success = await pool.query(
    `SELECT COUNT(*) FROM campaign_donations WHERE status = 'completed'`
  );

  const failed = await pool.query(
    `SELECT COUNT(*) FROM campaign_donations WHERE status = 'failed'`
  );

  return {
    total_donations: total.rows[0].count,
    successful_donations: success.rows[0].count,
    failed_donations: failed.rows[0].count
  };
}

module.exports = { getDonationStats };