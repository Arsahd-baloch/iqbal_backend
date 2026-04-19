const Analytics = require('./analytics.model');

// ================= DASHBOARD METRICS =================
const getDashboardMetrics = async () => {
  const [
    donations,
    campaigns,
    ngos,
    volunteers
  ] = await Promise.all([
    Analytics.totalDonations(),
    Analytics.totalCampaigns(),
    Analytics.totalNgos(),
    Analytics.totalVolunteers()
  ]);

  return {
    total_donations: donations,
    total_campaigns: campaigns,
    total_ngos: ngos,
    total_volunteers: volunteers
  };
};

// ================= SNAPSHOTS =================
const getSnapshots = async (query) => {
  const page = parseInt(query.page || 1);
  const limit = parseInt(query.limit || 20);
  const offset = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Analytics.getSnapshots({
      module: query.module,
      limit,
      offset
    }),
    Analytics.countSnapshots({ module: query.module })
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

// ================= FORECASTS =================
const getForecasts = async (query) => {
  const page = parseInt(query.page || 1);
  const limit = parseInt(query.limit || 20);
  const offset = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Analytics.getForecasts({
      campaign_id: query.campaign_id,
      limit,
      offset
    }),
    Analytics.countForecasts({
      campaign_id: query.campaign_id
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

module.exports = {
  getDashboardMetrics,
  getSnapshots,
  getForecasts
};