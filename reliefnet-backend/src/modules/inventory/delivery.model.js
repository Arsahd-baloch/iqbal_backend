const pool = require('../../config/db');

async function insertDeliveryProof({
  distribution_id,
  delivery_proof,
  verified_by_id
}) {

  const result = await pool.query(
    `INSERT INTO delivery_verification
     (distribution_id, delivery_proof, verified_by_id)
     VALUES ($1,$2,$3)
     RETURNING id, distribution_id`,
    [distribution_id, delivery_proof, verified_by_id]
  );

  return result.rows[0];
}

async function markDistributionDelivered(distributionId) {
  await pool.query(
    `UPDATE distribution_requests
     SET status = 'DELIVERED'
     WHERE id = $1`,
    [distributionId]
  );
}

module.exports = {
  insertDeliveryProof,
  markDistributionDelivered
};