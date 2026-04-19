const db = require("../../config/db");

// CREATE
exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO inventory 
     (ngo_id, item_name, quantity, unit, low_stock_alert)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [
      data.ngo_id,
      data.item_name,
      data.quantity,
      data.unit,
      data.low_stock_alert
    ]
  );

  return rows[0];
};

// FIND BY ID
exports.findById = async (id) => {
  const { rows } = await db.query(
    `SELECT * FROM inventory WHERE id=$1 AND deleted_at IS NULL`,
    [id]
  );

  return rows[0];
};

// FIND ALL
exports.findAll = async (filters = {}) => {
  let query = `SELECT * FROM inventory WHERE deleted_at IS NULL`;
  const values = [];

  if (filters.ngo_id) {
    values.push(filters.ngo_id);
    query += ` AND ngo_id = $${values.length}`;
  }

  const { rows } = await db.query(query, values);
  return rows;
};

// UPDATE
exports.update = async (id, data) => {
  const { rows } = await db.query(
    `UPDATE inventory
     SET item_name = COALESCE($1, item_name),
         quantity = COALESCE($2, quantity),
         unit = COALESCE($3, unit),
         last_updated = NOW()
     WHERE id=$4
     RETURNING *`,
    [data.item_name, data.quantity, data.unit, id]
  );

  return rows[0];
};

// DEDUCT STOCK
exports.deduct = async (id, qty) => {
  const { rows } = await db.query(
    `UPDATE inventory
     SET quantity = quantity - $1
     WHERE id=$2
     RETURNING *`,
    [qty, id]
  );

  return rows[0];
};

// SOFT DELETE
exports.softDelete = async (id) => {
  const { rows } = await db.query(
    `UPDATE inventory SET deleted_at=NOW() WHERE id=$1
     RETURNING *`,
    [id]
  );

  return rows[0];
};