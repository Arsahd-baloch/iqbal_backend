const { getDonationStats } = require('./reports.model');

async function generateDonationReport() {
  return await getDonationStats();
}

module.exports = { generateDonationReport };