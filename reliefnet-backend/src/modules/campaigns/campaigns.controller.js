const Service = require('./campaigns.service');

// ================= CREATE =================
const createCampaign = async (req, res) => {
  try {
    const data = await Service.createCampaign(req.body, req.user);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= ACTIVE =================
const getActiveCampaigns = async (req, res) => {
  try {
    const data = await Service.getActiveCampaigns();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= LIST =================
const getCampaigns = async (req, res) => {
  try {
    const result = await Service.getCampaigns(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DETAIL =================
const getCampaignById = async (req, res) => {
  try {
    const data = await Service.getCampaignById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Not found' });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= UPDATE =================
const updateCampaign = async (req, res) => {
  try {
    const data = await Service.updateCampaign(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= DELETE =================
const deleteCampaign = async (req, res) => {
  try {
    const data = await Service.deleteCampaign(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= ACTIVATE =================
const activateCampaign = async (req, res) => {
  try {
    const data = await Service.activateCampaign(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= CLOSE =================
const closeCampaign = async (req, res) => {
  try {
    const data = await Service.closeCampaign(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= SUMMARY =================
const getSummary = async (req, res) => {
  try {
    const data = await Service.getSummary(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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