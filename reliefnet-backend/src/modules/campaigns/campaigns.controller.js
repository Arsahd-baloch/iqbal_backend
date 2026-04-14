const { addCampaign, fetchActiveCampaigns } = require('./campaigns.service');

async function createCampaign(req, res) {
  try {
    const campaign = await addCampaign(req.body);
    res.status(201).json(campaign);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function getActiveCampaigns(req, res) {
  try {
    const campaigns = await fetchActiveCampaigns();
    res.status(200).json(campaigns);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { createCampaign, getActiveCampaigns };