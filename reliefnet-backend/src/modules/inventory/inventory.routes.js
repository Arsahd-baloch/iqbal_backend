const express = require("express");
const router = express.Router();
const controller = require("./inventory.controller");
const {authenticate} = require("../../middleware/auth.middleware");

// Add item
router.post("/", authenticate, controller.createItem);

// Get all items
router.get("/", authenticate, controller.getItems);

// Get by id
router.get("/:id", authenticate, controller.getItemById);

// Update item
router.patch("/:id", authenticate, controller.updateItem);

// Delete item
router.delete("/:id", authenticate, controller.deleteItem);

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