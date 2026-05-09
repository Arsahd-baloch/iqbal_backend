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
const Campaign = require('./campaigns.model');
const eventBus = require('../../events');
const EVENT_TYPES = require('../../events/eventTypes');
const guard = require('./campaigns.guard');

//BAlco made a change here

// ================= CREATE =================
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');

const createCampaign = async (data, user) => {
  const payload = {
    ...data,
    created_by: user.id,
    ngo_id: user.ngo_id, // IMPORTANT FIX
    slug: slugify(data.title), // AUTO GENERATED SLUG
    status: data.status || 'DRAFT'
  };

  const result = await Campaign.insertCampaign(payload);

  eventBus.emit(EVENT_TYPES.CAMPAIGN_CREATED, {
    campaign_id: result.id,
    created_by: result.created_by
  });

  return result;
};

// ================= GET ACTIVE =================
const getActiveCampaigns = async () => {
  return await Campaign.getActiveCampaigns();
};

// ================= LIST =================
const getCampaigns = async (query) => {
  const page = parseInt(query.page || 1);
  const limit = parseInt(query.limit || 10);
  const offset = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Campaign.getCampaigns({
      status: query.status,
      ngo_id: query.ngo_id,
      limit,
      offset
    }),
    Campaign.countCampaigns({
      status: query.status,
      ngo_id: query.ngo_id
    })
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

// ================= GET BY ID =================
const getCampaignById = async (id) => {
  return await Campaign.getCampaignById(id);
};

// ================= UPDATE =================
const updateCampaign = async (id, data) => {
  const  result =  await Campaign.updateCampaign(id, data);
  eventBus.emit(EVENT_TYPES.CAMPAIGN_UPDATED , {
    campaign_id: id, 
  changes: data
  })

  return result;
};


// ================= DELETE =================
const deleteCampaign = async (id) => {
  return await Campaign.deleteCampaign(id);
};

// ================= STATUS =================
const activateCampaign = async (id) => {
  const campaign = await Campaign.findById(id);

 guard.canActivateCampaign(campaign);

  return await Campaign.updateStatus(id , 'ACTIVE');
};



const closeCampaign = async (id) => {
  const campaign = await Campaign.findById(id);
  guard.canCloseCampaign(campaign);

  return await Campaign.updateStatus(id, 'CLOSED');
};

// ================= SUMMARY =================
const getSummary = async (id) => {
  return await Campaign.getCampaignSummary(id);
};

module.exports = {
  createCampaign,
  getActiveCampaigns,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  activateCampaign,
  closeCampaign,
  getSummary
};
const Service = require('./campaigns.service');

// ================= CREATE =================
const createCampaign = async (req, res) => {
  try {
    const data = await Service.createCampaign(req.body, req.user);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= ACTIVE =================
const getActiveCampaigns = async (req, res) => {
  try {
    const data = await Service.getActiveCampaigns();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LIST =================
const getCampaigns = async (req, res) => {
  try {
    const result = await Service.getCampaigns(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DETAIL =================
const getCampaignById = async (req, res) => {
  try {
    const data = await Service.getCampaignById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Not found' });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= UPDATE =================
const updateCampaign = async (req, res) => {
  try {
    const data = await Service.updateCampaign(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DELETE =================
const deleteCampaign = async (req, res) => {
  try {
    const data = await Service.deleteCampaign(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= ACTIVATE =================
const activateCampaign = async (req, res) => {
  try {
    const data = await Service.activateCampaign(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= CLOSE =================
const closeCampaign = async (req, res) => {
  try {
    const data = await Service.closeCampaign(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= SUMMARY =================
const getSummary = async (req, res) => {
  try {
    const data = await Service.getSummary(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createCampaign,
  getActiveCampaigns,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  activateCampaign,
  closeCampaign,
  getSummary
};
const express = require('express');
const router = express.Router();

const {
  createCampaign,
  getActiveCampaigns,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  activateCampaign,
  closeCampaign,
  getSummary
} = require('./campaigns.controller');

const { createDonation } = require('../donations/donations.controller');

const { authenticate, allowRoles, optionalAuth } = require('../../middleware/auth.middleware');
const {validate} = require('../../middleware/validate.middleware');
const {requireCampaignOwner} = require('../../middleware/campaignOwner');
const {createCampaignSchema , updateCampaignSchema , statusSchema} = require('./campaings.validation')

//==================Public ==================
router.get('/active', getActiveCampaigns);
router.get('/', getCampaigns);
router.get('/:id', getCampaignById);

// ================= CORE =================
router.post('/create',authenticate, allowRoles(['ngo_admin', 'admin']), validate(createCampaignSchema), createCampaign);
router.post('/:id/donations', authenticate, createDonation);


// ================= LIFECYCLE =================
router.patch('/:id', authenticate, validate(updateCampaignSchema), requireCampaignOwner, updateCampaign);
router.delete('/:id', authenticate, requireCampaignOwner, deleteCampaign);

router.patch('/:id/activate', authenticate, validate(statusSchema), allowRoles(['admin']), activateCampaign);
router.patch('/:id/close', authenticate, validate(statusSchema), allowRoles(['admin']), closeCampaign);

// ================= ANALYTICS =================
router.get('/:id/summary', getSummary);

module.exports = router;

// 🎯 CAMPAIGNS
// Create campaign
// POST /campaigns
// List campaigns (filters supported)
// GET /campaigns?status=ACTIVE&ngo_id=1
// Get campaign details
// GET /campaigns/:id
// Update campaign
// PATCH /campaigns/:id
// Publish campaign
// PATCH /campaigns/:id/activate
// Close campaign
// PATCH /campaigns/:id/close
// Delete campaign
// DELETE /campaigns/:id


// Campaign analytics
// Campaign summary
// GET /campaigns/:id/summary

// Returns:

// total donations
// donor count
// progress %
// forecast snapshot
