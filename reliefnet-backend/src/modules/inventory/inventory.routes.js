const express = require('express');
const router = express.Router();

const { addInventoryItem } = require('./inventory.controller');

router.post('/add', addInventoryItem);

module.exports = router;