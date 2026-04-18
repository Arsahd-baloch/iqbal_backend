const express = require('express');
const router = express.Router();
const { createDistribution } = require('./distribution.controller');

router.post('/create', createDistribution);

module.exports = router;



// 🚚 DISTRIBUTION SYSTEM
// Create distribution request
// POST /distributions
// List distribution requests
// GET /distributions?status=PENDING
// Get distribution details
// GET /distributions/:id
// Approve request
// PATCH /distributions/:id/approve
// Reject request
// PATCH /distributions/:id/reject
// Mark in transit
// PATCH /distributions/:id/in-transit
// Mark delivered
// PATCH /distributions/:id/delivered