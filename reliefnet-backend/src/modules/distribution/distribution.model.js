const db = require("../../config/db");

// CREATE
exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO distribution_requests
     (campaign_id, beneficiary_id, item_id, quantity, status)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [
      data.campaign_id,
      data.beneficiary_id,
      data.item_id,
      data.quantity,
      data.status,
    ]
  );

  return rows[0];
};

// FIND BY ID
exports.findById = async (id) => {
  const { rows } = await db.query(
    `SELECT * FROM distribution_requests WHERE id=$1 AND deleted_at IS NULL`,
    [id]
  );

  return rows[0];
};

// FIND ALL
exports.findAll = async (filters = {}) => {
  let q = `SELECT * FROM distribution_requests WHERE deleted_at IS NULL`;
  let v = [];

  if (filters.status) {
    v.push(filters.status);
    q += ` AND status=$${v.length}`;
  }

  const { rows } = await db.query(q, v);
  return rows;
};

// UPDATE STATUS
exports.updateStatus = async (id, status, approvedBy = null) => {
  const { rows } = await db.query(
    `UPDATE distribution_requests
     SET status=$1,
         approved_by = COALESCE($2, approved_by),
         approved_at = CASE WHEN $2 IS NOT NULL THEN NOW() ELSE approved_at END
     WHERE id=$3
     RETURNING *`,
    [status, approvedBy, id]
  );

  return rows[0];
};

// SOFT DELETE
exports.softDelete = async (id) => {
  await db.query(
    `UPDATE distribution_requests SET deleted_at=NOW() WHERE id=$1`,
    [id]
  );
};