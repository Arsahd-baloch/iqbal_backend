const Service = require('./analytics.service');

// ================= DASHBOARD =================
const getDashboardMetrics = async (req, res) => {
  try {
    const data = await Service.getDashboardMetrics(req.user);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= SNAPSHOTS =================
const getSnapshots = async (req, res) => {
  try {
    const data = await Service.getSnapshots(req.query);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= FORECASTS =================
const getForecasts = async (req, res) => {
  try {
    const data = await Service.getForecasts(req.query);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getDashboardMetrics,
  getSnapshots,
  getForecasts
};