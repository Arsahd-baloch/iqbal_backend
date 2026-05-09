const Campaign = require('./campaigns.model');
const eventBus = require('../../events');
const EVENT_TYPES = require('../../events/eventTypes');
const guard = require('./campaigns.guard');

//BAlco made a change here

// ================= CREATE =================
const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');

const createCampaign = async (data, user) => {
  const payload = {
    ...data,
    created_by: user.id,
    ngo_id: user.ngo_id,                                     // ✅ add
    slug: slugify(data.title, { lower: true, strict: true }), // ✅ add, // AUTO GENERATED SLUG
    status: data.status || 'DRAFT'
  };

  const result = await Campaign.insertCampaign(payload);

  eventBus.emit(EVENT_TYPES.CAMPAIGN_CREATED, {
    campaign_id: result.id,
    created_by: result.created_by
  });

  return result;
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
  const  result =  await Campaign.updateCampaign(id, data);
  eventBus.emit(EVENT_TYPES.CAMPAIGN_UPDATED , {
    campaign_id: id, 
  changes: data
  })

  return result;
};


// ================= DELETE =================
const deleteCampaign = async (id) => {
  return await Campaign.deleteCampaign(id);
};

// ================= STATUS =================
const activateCampaign = async (id) => {
  const campaign = await Campaign.findById(id);

 guard.canActivateCampaign(campaign);

  return await Campaign.updateStatus(id , 'ACTIVE');
};



const closeCampaign = async (id) => {
  const campaign = await Campaign.findById(id);
  guard.canCloseCampaign(campaign);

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