const express = require('express');
const router = express.Router();
const { createBeneficiary, getActiveBeneficiaries } = require('./beneficiaries.controller');

router.post('/create', createBeneficiary);
router.get('/active', getActiveBeneficiaries);

module.exports = router;