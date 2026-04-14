const {
  insertDistribution,
  getInventoryItem,
  reduceInventory
} = require('./distribution.model');

async function createDistributionRequest({ beneficiary_id, item_id, quantity }) {

  // 1. check inventory
  const item = await getInventoryItem(item_id);

  if (!item) throw new Error('Inventory item not found');
  if (item.quantity < quantity) throw new Error('Not enough stock');

  // 2. create distribution request
  const distribution = await insertDistribution({ beneficiary_id, item_id, quantity });

  // 3. reduce inventory
  await reduceInventory(item_id, quantity);

  return distribution;
}

module.exports = { createDistributionRequest };