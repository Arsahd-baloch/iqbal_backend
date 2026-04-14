const {
  insertDeliveryProof,
  markDistributionDelivered
} = require('./delivery.model');

async function createDeliveryVerification({
  distribution_id,
  delivery_proof,
  verified_by_id
}) {

  const verification = await insertDeliveryProof({
    distribution_id,
    delivery_proof,
    verified_by_id
  });

  await markDistributionDelivered(distribution_id);

  return verification;
}

module.exports = { createDeliveryVerification };