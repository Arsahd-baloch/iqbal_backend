const express = require('express');
const router = express.Router();
const { createDistribution } = require('./distribution.controller');

router.post('/create', createDistribution);

module.exports = router;