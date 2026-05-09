const Campaign = require('../modules/campaigns/campaigns.model');

const requireCampaignOwner = async (req, res, next) => {
  try {
    const campaign = await Campaign.getCampaignById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // admin bypass
    if (req.user.role === 'admin') {
      req.campaign = campaign;
      return next();
    }

    // ✅ Convert both to string before comparing
    if (String(campaign.created_by) !== String(req.user.id)) {
      return res.status(403).json({ error: 'Not campaign owner' });
    }

    req.campaign = campaign;
    next();
  } catch (err) {
    res.status(500).json({ error: err.message }); // ✅ added try/catch
  }
};

module.exports = { requireCampaignOwner };