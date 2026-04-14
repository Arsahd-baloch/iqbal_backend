const { getStatsFromDB ,getAnalyticsFromDB,getPendingFromDB , getRecentActivityFromDB } = require('./dashboard.model');


async function fetchDashboardStats() {
  return await getStatsFromDB();
}


async function fetchPendingVerifications() {
  return await getPendingFromDB();
}



async function fetchRecentActivity() {
  return await getRecentActivityFromDB();
}


async function fetchAnalytics() {
  return await getAnalyticsFromDB();
}


module.exports = { fetchAnalytics,fetchDashboardStats  , fetchPendingVerifications ,fetchRecentActivity};