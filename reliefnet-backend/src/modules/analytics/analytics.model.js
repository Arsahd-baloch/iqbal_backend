const db = require('../../config/db');

// ================= DASHBOARD METRICS =================
const totalDonations = async () => {
  const res = await db.query(`
    SELECT COALESCE(SUM(amount),0) AS total
    FROM campaign_donations
    WHERE status = 'COMPLETED'
  `);
  return parseFloat(res.rows[0].total);
};

const totalCampaigns = async () => {
  const res = await db.query(`
    SELECT COUNT(*) FROM campaigns
    WHERE deleted_at IS NULL
  `);
  return parseInt(res.rows[0].count, 10);
};

const totalNgos = async () => {
  const res = await db.query(`
    SELECT COUNT(*) FROM ngos
    WHERE deleted_at IS NULL
  `);
  return parseInt(res.rows[0].count, 10);
};

const totalVolunteers = async () => {
  const res = await db.query(`
    SELECT COUNT(*) FROM volunteers
    WHERE deleted_at IS NULL
  `);
  return parseInt(res.rows[0].count, 10);
};

// ================= SNAPSHOTS =================
const getSnapshots = async ({ module, limit, offset }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT *
    FROM analytics_snapshots
    WHERE 1=1
  `;

  if (module) {
    query += ` AND module_id = $${idx++}`;
    values.push(module);
  }

  query += ` ORDER BY snapshot_time DESC`;

  if (limit) {
    query += ` LIMIT $${idx++}`;
    values.push(limit);
  }

  if (offset !== undefined) {
    query += ` OFFSET $${idx++}`;
    values.push(offset);
  }

  const res = await db.query(query, values);
  return res.rows;
};

const countSnapshots = async ({ module }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT COUNT(*)
    FROM analytics_snapshots
    WHERE 1=1
  `;

  if (module) {
    query += ` AND module_id = $${idx++}`;
    values.push(module);
  }

  const res = await db.query(query, values);
  return parseInt(res.rows[0].count, 10);
};

// ================= FORECASTS =================
const getForecasts = async ({ campaign_id, limit, offset }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT *
    FROM forecasts
    WHERE 1=1
  `;

  if (campaign_id) {
    query += ` AND campaign_id = $${idx++}`;
    values.push(campaign_id);
  }

  query += ` ORDER BY generated_at DESC`;

  if (limit) {
    query += ` LIMIT $${idx++}`;
    values.push(limit);
  }

  if (offset !== undefined) {
    query += ` OFFSET $${idx++}`;
    values.push(offset);
  }

  const res = await db.query(query, values);
  return res.rows;
};

const countForecasts = async ({ campaign_id }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT COUNT(*)
    FROM forecasts
    WHERE 1=1
  `;

  if (campaign_id) {
    query += ` AND campaign_id = $${idx++}`;
    values.push(campaign_id);
  }

  const res = await db.query(query, values);
  return parseInt(res.rows[0].count, 10);
};

module.exports = {
  totalDonations,
  totalCampaigns,
  totalNgos,
  totalVolunteers,
  getSnapshots,
  countSnapshots,
  getForecasts,
  countForecasts
};