const express = require('express');
const router = express.Router();

const { addInventoryItem } = require('./inventory.controller');

router.post('/add', addInventoryItem);

module.exports = router;


// 📦 INVENTORY
// Add inventory item
// POST /inventory
// List inventory
// GET /inventory?ngo_id=1
// Update item quantity
// PATCH /inventory/:id
// Delete item
// DELETE /inventory/:id