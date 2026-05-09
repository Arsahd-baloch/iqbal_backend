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
    status,
    media_links,  // ✅ ADD THIS
    start_date,   // ✅ ADD THIS
    end_date      // ✅ ADD THIS
  } = data;

  const result = await db.query(
    `
    INSERT INTO campaigns (
      title, description, slug, ngo_id,
      created_by, donation_type,
      goal_amount, goal_quantity,
      status, media_links, start_date, end_date
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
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
      status || 'DRAFT',
      media_links ? JSON.stringify([media_links]) : null,  // ✅ fix
      start_date,   // ✅ ADD THIS
      end_date      // ✅ ADD THIS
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
  const { rows } = await db.query(`
    SELECT 
      id,
      goal_amount,
      total_amount AS total_donations,
      donor_count,
      CASE 
        WHEN goal_amount > 0 
        THEN (total_amount / goal_amount) * 100
        ELSE 0 
      END AS progress
    FROM campaigns
    WHERE id = $1
  `, [id]);

  return rows[0];
};
exports.incrementStats = async (input, client) => {
  let campaignId, amount, quantity;

  // ✅ NEW STYLE (preferred)
  if (typeof input === 'object') {
    campaignId = input.campaign_id;
    amount = input.amount || 0;
    quantity = input.quantity || 0;
  }
  // ✅ OLD STYLE (fallback — DO NOT BREAK EXISTING CODE)
  else {
    const { rows } = await client.query(
      `SELECT campaign_id, amount, quantity 
       FROM campaign_donations WHERE id=$1`,
      [input]
    );

    const d = rows[0];

    if (!d) throw new Error("Donation not found");

    campaignId = d.campaign_id;
    amount = d.amount || 0;
    quantity = d.quantity || 0;
  }

  const res = await client.query(
    `
    UPDATE campaigns 
    SET 
      total_amount = COALESCE(total_amount, 0) + $1,
      total_quantity = COALESCE(total_quantity, 0) + $2,
      donor_count = COALESCE(donor_count, 0) + 1
    WHERE id = $3
    RETURNING *
    `,
    [amount, quantity, campaignId]
  );

  return res.rows[0];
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