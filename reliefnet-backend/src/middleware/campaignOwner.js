const Campaign = require('../modules/campaigns/campaigns.model');

const requireCampaignOwner = async (req, res, next) => {
  const campaign = await Campaign.getCampaignById(req.params.id);

  if (!campaign) {
    return res.status(404).json({ error: 'Campaign not found' });
  }

  // admin bypass
  if (req.user.role === 'admin') {
    req.campaign = campaign;
    return next();
  }

  if (campaign.created_by !== req.user.id) {
    return res.status(403).json({ error: 'Not campaign owner' });
  }

  req.campaign = campaign;
  next();
};

module.exports = {requireCampaignOwner};