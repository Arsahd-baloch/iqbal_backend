const pool = require('../../config/db');

async function insertDonation({
  campaign_id,
  donor_id,
  donation_type,
  amount,
  quantity
}) {

  const result = await pool.query(
    `INSERT INTO campaign_donations
     (campaign_id, donor_id, donation_type, amount, quantity)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id, campaign_id, amount, quantity, status`,
    [campaign_id, donor_id, donation_type, amount || null, quantity || null]
  );

  return result.rows[0];
}

async function getDonationsByCampaign(campaignId) {
  const result = await pool.query(
    `SELECT * FROM campaign_donations WHERE campaign_id = $1`,
    [campaignId]
  );
  return result.rows;
}

async function updateCampaignTotals(donation) {

  if (donation.amount) {
    await pool.query(
      `UPDATE campaigns
       SET total_amount = COALESCE(total_amount,0) + $1,
           donor_count = donor_count + 1
       WHERE id = $2`,
      [donation.amount, donation.campaign_id]
    );
  }

  if (donation.quantity) {
    await pool.query(
      `UPDATE campaigns
       SET total_quantity = total_quantity + $1,
           donor_count = donor_count + 1
       WHERE id = $2`,
      [donation.quantity, donation.campaign_id]
    );
  }
}

module.exports = {
  insertDonation,
  getDonationsByCampaign,
  updateCampaignTotals
};