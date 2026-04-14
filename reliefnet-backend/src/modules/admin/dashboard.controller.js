const { fetchDashboardStats, fetchAnalytics,fetchRecentActivity ,fetchPendingVerifications} = require('./dashboard.service');



async function getDashboardStats(req, res) {
  try {
    const stats = await fetchDashboardStats();
    res.status(200).json(stats);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}


async function getPendingVerifications(req, res) {
  try {
    const data = await fetchPendingVerifications();
    res.status(200).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}



async function getRecentActivity(req, res) {
  try {
    const data = await fetchRecentActivity();
    res.status(200).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}




const {  } = require('./dashboard.service');

async function getAnalytics(req, res) {
  try {
    const data = await fetchAnalytics();
    res.status(200).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { getDashboardStats ,getAnalytics, getPendingVerifications, getRecentActivity};