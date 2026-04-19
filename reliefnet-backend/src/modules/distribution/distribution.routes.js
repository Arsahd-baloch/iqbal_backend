const express = require("express");
const router = express.Router();
const controller = require("./distribution.controller");
const {authenticate} = require("../../middleware/auth.middleware");

// Create request
router.post("/", authenticate, controller.createRequest);

// List requests
router.get("/", authenticate, controller.getRequests);

// Get by id
router.get("/:id", authenticate, controller.getRequestById);

// Approve
router.patch("/:id/approve", authenticate, controller.approveRequest);

// Reject
router.patch("/:id/reject", authenticate, controller.rejectRequest);

// Mark delivered
router.patch("/:id/deliver", authenticate, controller.markDelivered);

// Delete (soft)
router.delete("/:id", authenticate, controller.deleteRequest);

module.exports = router;