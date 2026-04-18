const express = require('express');
const router = express.Router();
const { createBeneficiary, getActiveBeneficiaries } = require('./beneficiaries.controller');

router.post('/create', createBeneficiary);
router.get('/active', getActiveBeneficiaries);

module.exports = router;

// 👥 BENEFICIARIES
// Create beneficiary
// POST /beneficiaries
// List beneficiaries
// GET /beneficiaries
// Get beneficiary
// GET /beneficiaries/:id
// Verify beneficiary
// PATCH /beneficiaries/:id/verify
// Update beneficiary
// PATCH /beneficiaries/:id