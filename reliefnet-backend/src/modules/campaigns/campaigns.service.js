const Campaign = require('./campaigns.model');

// ================= CREATE =================
const createCampaign = async (data, user) => {
  const payload = {
    ...data,
    created_by: user.id
  };

  return await Campaign.insertCampaign(payload);
};

// ================= GET ACTIVE =================
const getActiveCampaigns = async () => {
  return await Campaign.getActiveCampaigns();
};

// ================= LIST =================
const getCampaigns = async (query) => {
  const page = parseInt(query.page || 1);
  const limit = parseInt(query.limit || 10);
  const offset = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Campaign.getCampaigns({
      status: query.status,
      ngo_id: query.ngo_id,
      limit,
      offset
    }),
    Campaign.countCampaigns({
      status: query.status,
      ngo_id: query.ngo_id
    })
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

// ================= GET BY ID =================
const getCampaignById = async (id) => {
  return await Campaign.getCampaignById(id);
};

// ================= UPDATE =================
const updateCampaign = async (id, data) => {
  return await Campaign.updateCampaign(id, data);
};

// ================= DELETE =================
const deleteCampaign = async (id) => {
  return await Campaign.deleteCampaign(id);
};

// ================= STATUS =================
const activateCampaign = async (id) => {
  return await Campaign.updateStatus(id, 'ACTIVE');
};

const closeCampaign = async (id) => {
  return await Campaign.updateStatus(id, 'CLOSED');
};

// ================= SUMMARY =================
const getSummary = async (id) => {
  return await Campaign.getCampaignSummary(id);
};

module.exports = {
  createCampaign,
  getActiveCampaigns,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  activateCampaign,
  closeCampaign,
  getSummary
};