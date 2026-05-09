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

// ✅ After — admin + ngo_admin
router.patch('/:id/activate', authenticate, validate(statusSchema), allowRoles(['admin', 'ngo_admin']), activateCampaign);
router.patch('/:id/close',    authenticate, validate(statusSchema), allowRoles(['admin', 'ngo_admin']), closeCampaign);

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