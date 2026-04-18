const express = require('express');
const router = express.Router();
const { donateToCampaign, getCampaignDonations } = require('./donations.controller');
const { processPayment } = require('./donations.controller');



router.post('/donate', donateToCampaign);
router.get('/campaign/:id', getCampaignDonations);
router.post('/pay', processPayment);
module.exports = router;


// 💰 DONATIONS
// Create donation
// POST /campaigns/:id/donations
// List donations
// GET /donations?campaign_id=1&status=PENDING
// Get donation details
// GET /donations/:id
// Verify donation (admin/NGO)
// PATCH /donations/:id/verify
// Cancel donation
// PATCH /donations/:id/cancel
// Donation transactions
// Create transaction (payment gateway)
// POST /donations/:id/transactions
// Webhook (payment provider)
// POST /payments/webhook
// Transaction status
// GET /transactions/:id