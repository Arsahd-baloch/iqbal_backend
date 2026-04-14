const { createDonation, fetchCampaignDonations, handlePayment } = require('./donations.service');



async function donateToCampaign(req, res) {
  try {
    const donation = await createDonation(req.body);
    res.status(201).json(donation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function getCampaignDonations(req, res) {
  try {
    const donations = await fetchCampaignDonations(req.params.id);
    res.status(200).json(donations);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}



async function processPayment(req, res) {
  try {
    const payment = await handlePayment(req.body);
    res.status(201).json(payment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { donateToCampaign, getCampaignDonations ,processPayment};