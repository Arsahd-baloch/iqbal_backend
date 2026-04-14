const pool = require('../../config/db');

async function insertInventoryItem({
  ngo_id,
  item_name,
  quantity,
  unit
}) {

  const result = await pool.query(
    `INSERT INTO inventory
     (ngo_id, item_name, quantity, unit)
     VALUES ($1,$2,$3,$4)
     RETURNING id, item_name, quantity, unit`,
    [ngo_id, item_name, quantity, unit]
  );

  return result.rows[0];
}

module.exports = { insertInventoryItem };