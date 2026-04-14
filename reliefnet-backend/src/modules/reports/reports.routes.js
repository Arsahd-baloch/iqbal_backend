const express = require('express');
const router = express.Router();
const { getDonationReport } = require('./reports.controller');

router.get('/donations', getDonationReport);

module.exports = router;