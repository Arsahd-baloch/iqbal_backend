const express = require('express');
const router = express.Router();
const { createNGO, getActiveNGOs } = require('./ngos.controller');

router.post('/create', createNGO);
router.get('/active', getActiveNGOs);

module.exports = router;

// 🏢 NGOS
// Create NGO
// POST /ngos
// Get all NGOs
// GET /ngos
// Get NGO by ID
// GET /ngos/:id
// Update NGO
// PATCH /ngos/:id
// Verify NGO (admin)
// PATCH /ngos/:id/verify
// Delete NGO (soft delete)
// DELETE /ngos/:id