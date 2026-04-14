const express = require('express');
const router = express.Router();
const { createCampaign, getActiveCampaigns } = require('./campaigns.controller');

router.post('/create', createCampaign);
router.get('/active', getActiveCampaigns);

module.exports = router;