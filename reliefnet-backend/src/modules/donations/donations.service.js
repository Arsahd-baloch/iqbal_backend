const { insertDonation, getDonationsByCampaign, updateCampaignTotals } = require('./donations.model');
const { insertTransaction, markDonationCompleted } = require('./transactions.model');

async function createDonation(data) {

  const donation = await insertDonation(data);

  // update totals in campaigns table
  await updateCampaignTotals(donation);

  return donation;
}

async function fetchCampaignDonations(campaignId) {
  return await getDonationsByCampaign(campaignId);
}


async function handlePayment(data) {

  const txn = await insertTransaction(data);

  // if payment successful -> update donation
  if (txn.status === 'success') {
    await markDonationCompleted(data.donation_id);
  }

  return txn;
}



module.exports = { createDonation, fetchCampaignDonations , handlePayment };