const pool = require('../../config/db');

async function insertTransaction({
  donation_id,
  provider,
  provider_txn_id,
  payment_method,
  amount,
  currency
}) {

  const result = await pool.query(
    `INSERT INTO donation_transactions
     (donation_id, provider, provider_txn_id, payment_method, amount, currency, status)
     VALUES ($1,$2,$3,$4,$5,$6,'success')
     RETURNING id, donation_id, status`,
    [donation_id, provider, provider_txn_id, payment_method, amount, currency]
  );

  return result.rows[0];
}

async function markDonationCompleted(donationId) {
  await pool.query(
    `UPDATE campaign_donations
     SET status = 'completed'
     WHERE id = $1`,
    [donationId]
  );
}

module.exports = { insertTransaction, markDonationCompleted };