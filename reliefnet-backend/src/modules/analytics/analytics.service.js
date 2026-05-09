const Analytics = require('./analytics.model');
const Snapshot = require('./analytics.snapshot.model');
// ================= DASHBOARD METRICS =================
const getDashboardMetrics = async () => {
  // run BOTH in parallel
  const [
    liveDonations,
    liveCampaigns,
    liveNgos,
    liveVolunteers,
    snapshotMetrics
  ] = await Promise.all([
    Analytics.totalDonations(),
    Analytics.totalCampaigns(),
    Analytics.totalNgos(),
    Analytics.totalVolunteers(),
    Snapshot.getSnapshotMetrics()
  ]);

  return {
    // 👇 prefer snapshot if exists, fallback to live
    total_donations: snapshotMetrics.total_donations ?? liveDonations,
    donation_count: snapshotMetrics.donation_count ?? 0,

    campaign_count: snapshotMetrics.campaign_count ?? liveCampaigns,
    total_campaigns: liveCampaigns,

    total_ngos: liveNgos,
    total_volunteers: liveVolunteers,

    distribution_completed: snapshotMetrics.distribution_completed ?? 0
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

const processDonationCompleted = async (payload) => {
  await Snapshot.increment('total_donations', payload.amount || 0);
  await Snapshot.increment('donation_count', 1);
};

// Replace the old increment line with this:
const processCampaignCreated = async () => {
  // Use raw SQL since Snapshot.increment isn't working with your current setup
  await db.query(
    'UPDATE snapshots SET campaign_count = campaign_count + 1 WHERE id = 1'
  );
};

const processDistributionDelivered = async () => {
  await Snapshot.increment('distribution_completed', 1);
};
module.exports = {
  getDashboardMetrics,
  getSnapshots,
  getForecasts,
  processDonationCompleted,
  processCampaignCreated,
  processDistributionDelivered
};