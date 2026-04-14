const { generateDonationReport } = require('./reports.service');

async function getDonationReport(req, res) {
  try {
    const report = await generateDonationReport();
    res.status(200).json(report);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { getDonationReport };