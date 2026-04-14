const { insertCampaign, selectActiveCampaigns } = require('./campaigns.model');

async function addCampaign(campaignData) {
  const campaign = await insertCampaign(campaignData);
  return campaign;
}

async function fetchActiveCampaigns() {
  const campaigns = await selectActiveCampaigns();
  return campaigns;
}

module.exports = { addCampaign, fetchActiveCampaigns };