const express = require('express');
const router = express.Router();
const { createNGO, getActiveNGOs } = require('./ngos.controller');

router.post('/create', createNGO);
router.get('/active', getActiveNGOs);

module.exports = router;