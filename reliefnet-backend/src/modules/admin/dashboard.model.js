const pool = require('../../config/db');

async function getStatsFromDB() {

  const totalUsers = await pool.query(
    `SELECT COUNT(*) FROM users WHERE deleted_at IS NULL`
  );

  const totalNGOs = await pool.query(
    `SELECT COUNT(*) FROM active_ngos`
  );

  const activeCampaigns = await pool.query(
    `SELECT COUNT(*) FROM campaigns WHERE status = 'ACTIVE'`
  );

  const totalDonations = await pool.query(
    `SELECT COUNT(*) FROM campaign_donations`
  );

  return {
    total_users: totalUsers.rows[0].count,
    total_ngos: totalNGOs.rows[0].count,
    active_campaigns: activeCampaigns.rows[0].count,
    total_donations: totalDonations.rows[0].count
  };
}



async function getPendingFromDB() {

  const pendingNGOs = await pool.query(
    `SELECT id, name, registration_number
     FROM ngos
     WHERE verification_status = 'PENDING'`
  );

  const pendingBeneficiaries = await pool.query(
    `SELECT id, name, address
     FROM beneficiaries
     WHERE verification_status = 'PENDING'`
  );

  const pendingDonations = await pool.query(
    `SELECT id, campaign_id, amount, status
     FROM campaign_donations
     WHERE status = 'pending'`
  );

  return {
    pending_ngos: pendingNGOs.rows,
    pending_beneficiaries: pendingBeneficiaries.rows,
    pending_donations: pendingDonations.rows
  };
}


async function getRecentActivityFromDB() {

  const recentLogins = await pool.query(`
    SELECT u.name, l.login_time, l.success
    FROM login_history l
    JOIN users u ON u.id = l.user_id
    ORDER BY l.login_time DESC
    LIMIT 10
  `);

  const recentActions = await pool.query(`
    SELECT u.name, a.action, a.entity_type, a.created_at
    FROM audit_logs a
    LEFT JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC
    LIMIT 10
  `);

  return {
    recent_logins: recentLogins.rows,
    recent_actions: recentActions.rows
  };
}

async function getAnalyticsFromDB() {

  const donationsPerDay = await pool.query(`
    SELECT DATE(donated_at) as date, COUNT(*) as total
    FROM campaign_donations
    GROUP BY DATE(donated_at)
    ORDER BY date ASC
  `);

  const usersPerDay = await pool.query(`
    SELECT DATE(created_at) as date, COUNT(*) as total
    FROM users
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `);

  const campaignsPerDay = await pool.query(`
    SELECT DATE(created_at) as date, COUNT(*) as total
    FROM campaigns
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `);

  const ngosPerDay = await pool.query(`
    SELECT DATE(created_at) as date, COUNT(*) as total
    FROM ngos
    GROUP BY DATE(created_at)
    ORDER BY date ASC
  `);

  return {
    donations_per_day: donationsPerDay.rows,
    users_per_day: usersPerDay.rows,
    campaigns_per_day: campaignsPerDay.rows,
    ngos_per_day: ngosPerDay.rows
  };
}


module.exports = { getStatsFromDB ,getAnalyticsFromDB  , getPendingFromDB ,getRecentActivityFromDB};