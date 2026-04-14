const pool = require('../../config/db');

async function getInventoryItem(itemId) {
  const result = await pool.query(
    `SELECT * FROM inventory WHERE id = $1`,
    [itemId]
  );
  return result.rows[0];
}

async function insertDistribution({ beneficiary_id, item_id, quantity }) {
  const result = await pool.query(
    `INSERT INTO distribution_requests
     (beneficiary_id, item_id, quantity)
     VALUES ($1,$2,$3)
     RETURNING id, quantity, status`,
    [beneficiary_id, item_id, quantity]
  );

  return result.rows[0];
}

async function reduceInventory(itemId, quantity) {
  await pool.query(
    `UPDATE inventory
     SET quantity = quantity - $1
     WHERE id = $2`,
    [quantity, itemId]
  );
}

module.exports = {
  getInventoryItem,
  insertDistribution,
  reduceInventory
};