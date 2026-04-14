const { insertInventoryItem } = require('./inventory.model');

async function createInventoryItem(data) {
  return await insertInventoryItem(data);
}

module.exports = { createInventoryItem };