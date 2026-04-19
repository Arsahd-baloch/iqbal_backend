const Service = require('./reports.service');

// ================= GENERATE =================
const generateReport = async (req, res) => {
  try {
    const data = await Service.generateReport(req.body, req.user);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LIST =================
const getReports = async (req, res) => {
  try {
    const data = await Service.getReports(req.query);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GET BY ID =================
const getReportById = async (req, res) => {
  try {
    const data = await Service.getReportById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Report not found' });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  generateReport,
  getReports,
  getReportById
};