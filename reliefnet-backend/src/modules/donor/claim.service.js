// services/claim.service.js
const Claim = require('./claim.model');
const GeneralDonation = require('./generalDonation.model');

const createClaim = async (data) => {
  // Check donation exists
  const donation = await GeneralDonation.findById(data.general_donation_id);
  if (!donation) throw new Error('Donation not found');

  // Check donation not already fully claimed
  if (donation.status === 'CANCELLED') {
    throw new Error('This donation is no longer available');
  }

  return await Claim.create(data);
};

const getDonationClaims = async (general_donation_id, donor_id) => {
  // Verify donation belongs to this donor
  const donation = await GeneralDonation.findById(general_donation_id);
  if (!donation) throw new Error('Donation not found');
  if (donation.donor_id !== donor_id) {
    throw new Error('Not authorized to view these claims');
  }

  return await Claim.findByDonationId(general_donation_id);
};

const getMyClaims = async (beneficiary_id) => {
  return await Claim.findByBeneficiaryId(beneficiary_id);
};

const reviewClaim = async (claimId, donor_id, action, note) => {
  // Find claim
  const claim = await Claim.findById(claimId);
  if (!claim) throw new Error('Claim not found');

  // Verify donor owns this donation
  if (claim.donor_id !== donor_id) {
    throw new Error('Not authorized to review this claim');
  }

  // Check claim is still pending
  if (claim.status !== 'PENDING') {
    throw new Error(`Claim already ${claim.status.toLowerCase()}`);
  }

  const status = action === 'APPROVE' ? 'APPROVED' : 'REJECTED';

  return await Claim.review(claimId, {
    status,
    donor_review_note: note,
    approved_by: donor_id,
  });
};

module.exports = {
  createClaim,
  getDonationClaims,
  getMyClaims,
  reviewClaim,
};