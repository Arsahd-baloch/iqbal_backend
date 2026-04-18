const express = require('express');
const router = express.Router();
const { verifyDelivery } = require('./delivery.controller');

router.post('/verify', verifyDelivery);

module.exports = router;


// Delivery verification
// POST /distributions/:id/verify-delivery