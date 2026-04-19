const express = require("express");
const router = express.Router();
const controller = require("./beneficiaries.controller");
const {authenticate}= require("../../middleware/auth.middleware");

// Create beneficiary
router.post("/", authenticate, controller.createBeneficiary);

// Get all beneficiaries
router.get("/", authenticate, controller.getBeneficiaries);

// Get by id
router.get("/:id", authenticate, controller.getBeneficiaryById);

// Verify (admin/ngo)
router.patch("/:id/verify", authenticate, controller.verifyBeneficiary);

// Update
router.patch("/:id", authenticate, controller.updateBeneficiary);

// Delete (soft delete)
router.delete("/:id", authenticate, controller.deleteBeneficiary);

module.exports = router;
// 👥 BENEFICIARIES
// Create beneficiary
// POST /beneficiaries
// List beneficiaries
// GET /beneficiaries
// Get beneficiary
// GET /beneficiaries/:id
// Verify beneficiary
// PATCH /beneficiaries/:id/verify
// Update beneficiary
// PATCH /beneficiaries/:id