const express = require('express');
const router = express.Router();
const { donateToCampaign, getCampaignDonations } = require('./donations.controller');
const { processPayment } = require('./donations.controller');



router.post('/donate', donateToCampaign);
router.get('/campaign/:id', getCampaignDonations);
router.post('/pay', processPayment);
module.exports = router;