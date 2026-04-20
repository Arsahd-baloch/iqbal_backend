const db = require("../../config/db");

exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO donation_transactions 
     (donation_id, provider, provider_txn_id, payment_method, amount, currency, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING *`,
    [data.donation_id, data.provider, data.provider_txn_id, data.payment_method, data.amount, data.currency, data.status]
  );
  return rows[0];
};

exports.findByProviderTxnId = async (txnId, client = db, forUpdate = false) => {
  let query = `
    SELECT * FROM donation_transactions
    WHERE provider_txn_id = $1
  `;

  if (forUpdate) {
    query += ` FOR UPDATE`;
  }

  const res = await client.query(query, [txnId]);
  return res.rows[0];
};
exports.updateStatus = async (id, status, payload, client = db) => {
  const { rows } = await client.query(
    `UPDATE donation_transactions 
     SET status=$1, provider_response=$2, processed_at=NOW()
     WHERE id=$3 RETURNING *`,
    [status, payload, id]
  );
  return rows[0];
};

exports.findById = async (id) => {
  const { rows } = await db.query(
    `SELECT * FROM donation_transactions WHERE id=$1`,
    [id]
  );
  return rows[0];
};
exports.findByDonationId = async (donationId) => {
  const { rows } = await db.query(
    `SELECT * FROM donation_transactions WHERE donation_id=$1`,
    [donationId]
  );
  return rows;
};