const express = require('express');
const router = express.Router();
const { createCampaign, getActiveCampaigns } = require('./campaigns.controller');

router.post('/create', createCampaign);
router.get('/active', getActiveCampaigns);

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