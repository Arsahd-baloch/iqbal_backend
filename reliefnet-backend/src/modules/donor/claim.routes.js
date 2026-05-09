// routes/claim.routes.js
const router = require('express').Router();
const {authenticate,optionalAuth} = require('../../middleware/auth.middleware');
const {
  createClaim,
  getDonationClaims,
  getMyClaims,
  reviewClaim,
} = require('./claim.controller');

// Beneficiary creates claim
router.post('/', authenticate, createClaim);

// Beneficiary views own claims
router.get('/my', authenticate, getMyClaims);

// Donor views claims on their donation
router.get('/donation/:donationId', authenticate, getDonationClaims);

// Donor approves or rejects
router.patch('/:claimId/review', authenticate, reviewClaim);

module.exports = router;