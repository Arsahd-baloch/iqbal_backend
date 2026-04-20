// canActivateCampaign()
// canCloseCampaign()
// canAcceptDonation()
// validateFundingLimits()


// campaigns/campaigns.guard.js

const Campaign = require('./campaigns.model');

// ------------------------------
// VALID STATUS TRANSITIONS
// ------------------------------
const ALLOWED_TRANSITIONS = {
  DRAFT: ['ACTIVE'],
  ACTIVE: ['CLOSED'],
  CLOSED: []
};

const canTransition = (currentStatus, newStatus) => {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(newStatus);
};

// ------------------------------
// CAN ACTIVATE CAMPAIGN
// ------------------------------
const canActivateCampaign = (campaign) => {
  if (!campaign) throw new Error('Campaign not found');

  if (campaign.deleted_at) {
    throw new Error('Campaign is deleted');
  }

  if (campaign.status !== 'DRAFT') {
    throw new Error('Only DRAFT campaigns can be activated');
  }

  if (!campaign.goal_amount || Number(campaign.goal_amount) <= 0) {
    throw new Error('Campaign must have a valid goal amount');
  }

  if (!campaign.ngo_id) {
    throw new Error('Campaign must belong to an NGO');
  }

  return true;
};

// ------------------------------
// CAN CLOSE CAMPAIGN
// ------------------------------
const canCloseCampaign = (campaign) => {
  if (!campaign) throw new Error('Campaign not found');

  if (campaign.status !== 'ACTIVE') {
    throw new Error('Only ACTIVE campaigns can be closed');
  }

  return true;
};

// ------------------------------
// CAN ACCEPT DONATION
// ------------------------------
const canAcceptDonation = (campaign) => {
  if (!campaign) throw new Error('Campaign not found');

  if (campaign.deleted_at) {
    throw new Error('Campaign deleted');
  }

  if (campaign.status !== 'ACTIVE') {
    throw new Error('Campaign not active');
  }

  const now = new Date();

  if (campaign.start_date && now < campaign.start_date) {
    throw new Error('Campaign not started');
  }

  if (campaign.end_date && now > campaign.end_date) {
    throw new Error('Campaign expired');
  }

  if (
    campaign.goal_amount &&
    Number(campaign.total_amount || 0) >= Number(campaign.goal_amount)
  ) {
    throw new Error('Campaign already fully funded');
  }

  return true;
};


// ------------------------------
// EXPORTS
// ------------------------------
module.exports = {
  canTransition,
  canActivateCampaign,
  canCloseCampaign,
  canAcceptDonation
};