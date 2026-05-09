// controllers/claim.controller.js
const asyncHandler = require('express-async-handler');
const service = require('./claim.service');
const {
  createClaimSchema,
  reviewClaimSchema,
} = require('./generalDonation.validation');

// POST /api/claims (beneficiary)
exports.createClaim = asyncHandler(async (req, res) => {
  const { error, value } = createClaimSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  const result = await service.createClaim({
    ...value,
    beneficiary_id: req.user.beneficiary_id,
  });

  res.status(201).json({ success: true, data: result });
});

// GET /api/claims/donation/:donationId (donor views claims)
exports.getDonationClaims = asyncHandler(async (req, res) => {
  const result = await service.getDonationClaims(
    Number(req.params.donationId),
    req.user.id
  );
  res.json({ success: true, data: result });
});

// GET /api/claims/my (beneficiary views own claims)
exports.getMyClaims = asyncHandler(async (req, res) => {
  const result = await service.getMyClaims(req.user.beneficiary_id);
  res.json({ success: true, data: result });
});

// PATCH /api/claims/:claimId/review (donor approves/rejects)
exports.reviewClaim = asyncHandler(async (req, res) => {
  const { error, value } = reviewClaimSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  const result = await service.reviewClaim(
    Number(req.params.claimId),
    req.user.id,
    value.action,
    value.note
  );

  res.json({ success: true, data: result });
});