const db = require('../../config/db');

// ================= CREATE =================
const insertCampaign = async (data) => {
  const {
    title,
    description,
    slug,
    ngo_id,
    created_by,
    donation_type,
    goal_amount,
    goal_quantity,
    status
  } = data;

  const result = await db.query(
    `
    INSERT INTO campaigns (
      title, description, slug, ngo_id,
      created_by, donation_type,
      goal_amount, goal_quantity,
      status
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    RETURNING *
    `,
    [
      title,
      description,
      slug,
      ngo_id,
      created_by,
      donation_type,
      goal_amount,
      goal_quantity,
      status || 'DRAFT'
    ]
  );

  return result.rows[0];
};

// ================= GET BY ID =================
const getCampaignById = async (id) => {
  const result = await db.query(
    `SELECT * FROM campaigns WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );

  return result.rows[0];
};

// ================= ACTIVE CAMPAIGNS =================
const getActiveCampaigns = async () => {
  const result = await db.query(
    `
    SELECT *
    FROM campaigns
    WHERE status = 'ACTIVE'
    AND deleted_at IS NULL
    ORDER BY created_at DESC
    `
  );

  return result.rows;
};

// ================= LIST WITH FILTERS + PAGINATION =================
const getCampaigns = async ({ status, ngo_id, limit, offset }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT *
    FROM campaigns
    WHERE deleted_at IS NULL
  `;

  if (status) {
    query += ` AND status = $${idx++}`;
    values.push(status);
  }

  if (ngo_id) {
    query += ` AND ngo_id = $${idx++}`;
    values.push(ngo_id);
  }

  query += ` ORDER BY created_at DESC`;

  if (limit) {
    query += ` LIMIT $${idx++}`;
    values.push(limit);
  }

  if (offset !== undefined) {
    query += ` OFFSET $${idx++}`;
    values.push(offset);
  }

  const result = await db.query(query, values);
  return result.rows;
};

// ================= COUNT =================
const countCampaigns = async ({ status, ngo_id }) => {
  const values = [];
  let idx = 1;

  let query = `
    SELECT COUNT(*) FROM campaigns
    WHERE deleted_at IS NULL
  `;

  if (status) {
    query += ` AND status = $${idx++}`;
    values.push(status);
  }

  if (ngo_id) {
    query += ` AND ngo_id = $${idx++}`;
    values.push(ngo_id);
  }

  const result = await db.query(query, values);
  return parseInt(result.rows[0].count, 10);
};

// ================= UPDATE =================
const updateCampaign = async (id, data) => {
  const fields = [];
  const values = [];
  let idx = 1;

  Object.entries(data).forEach(([key, value]) => {
    fields.push(`${key} = $${idx++}`);
    values.push(value);
  });

  values.push(id);

  const result = await db.query(
    `
    UPDATE campaigns
    SET ${fields.join(', ')}, updated_at = NOW()
    WHERE id = $${idx}
    RETURNING *
    `,
    values
  );

  return result.rows[0];
};

// ================= SOFT DELETE =================
const deleteCampaign = async (id) => {
  const result = await db.query(
    `
    UPDATE campaigns
    SET deleted_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];
};

// ================= STATUS UPDATE =================
const updateStatus = async (id, status) => {
  const result = await db.query(
    `
    UPDATE campaigns
    SET status = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING *
    `,
    [status, id]
  );

  return result.rows[0];
};

// ================= SUMMARY =================
const getCampaignSummary = async (id) => {
  const result = await db.query(
    `
    SELECT
      c.id,
      c.goal_amount,
      COALESCE(SUM(cd.amount), 0) AS total_donations,
      COUNT(DISTINCT cd.donor_id) AS donor_count,
      CASE
        WHEN c.goal_amount > 0
        THEN (COALESCE(SUM(cd.amount),0) / c.goal_amount) * 100
        ELSE 0
      END AS progress
    FROM campaigns c
    LEFT JOIN campaign_donations cd ON cd.campaign_id = c.id
    WHERE c.id = $1
    GROUP BY c.id
    `,
    [id]
  );

  return result.rows[0];
};

exports.incrementStats = async (donationId, client) => {
  const { rows } = await client.query(
    `SELECT campaign_id, amount, quantity 
     FROM campaign_donations WHERE id=$1`,
    [donationId]
  );

  const d = rows[0];

  const amount = typeof d.amount === 'string' ? parseFloat(d.amount) : d.amount;
  const quantity = d.quantity === null ? null : typeof d.quantity === 'string' ? parseInt(d.quantity) : d.quantity;
  const campaignId = typeof d.campaign_id === 'string' ? parseInt(d.campaign_id) : d.campaign_id;

  await client.query(
    `UPDATE campaigns 
     SET total_amount = total_amount + COALESCE($1::NUMERIC,0),
         total_quantity = total_quantity + COALESCE($2::INTEGER,0),
         donor_count = donor_count + 1
     WHERE id=$3`,
    [amount, quantity, campaignId]
  );
};

module.exports = {
  insertCampaign,
  getCampaignById,
  findById: getCampaignById,
  getActiveCampaigns,
  getCampaigns,
  countCampaigns,
  updateCampaign,
  deleteCampaign,
  updateStatus,
  getCampaignSummary,
  incrementStats: exports.incrementStats
};