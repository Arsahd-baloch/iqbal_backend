const express = require("express");
const router = express.Router();
const controller = require("./donations.controller");
const {authenticate} = require("../../middleware/auth.middleware");

// Donations
router.get("/", authenticate, controller.getDonations);
router.get("/:id", authenticate, controller.getDonationById);
router.patch("/:id/verify", authenticate, controller.verifyDonation);
router.patch("/:id/cancel", authenticate, controller.cancelDonation);

// Transactions
router.post("/:id/transactions", authenticate, controller.createTransaction);
router.get("/:id/transactions", authenticate, controller.getDonationTransactions);
router.get("/transactions/:id", authenticate, controller.getTransaction);

// Webhook
router.post("/payments/webhook", controller.handleWebhook);



module.exports = router;

// 💰 DONATIONS
// Create donation
// POST /campaigns/:id/donations
// List donations
// GET /donations?campaign_id=1&status=PENDING
// Get donation details
// GET /donations/:id
// Verify donation (admin/NGO)
// PATCH /donations/:id/verify
// Cancel donation
// PATCH /donations/:id/cancel
// Donation transactions
// Create transaction (payment gateway)
// POST /donations/:id/transactions
// Webhook (payment provider)
// POST /payments/webhook
// Transaction status
// GET /transactions/:id