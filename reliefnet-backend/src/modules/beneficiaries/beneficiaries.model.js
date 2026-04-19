const db = require("../../config/db");

// CREATE
exports.create = async (data) => {
  const { rows } = await db.query(
    `INSERT INTO beneficiaries 
     (name, age, gender, address, phone, verification_status)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING *`,
    [
      data.name,
      data.age,
      data.gender,
      data.address,
      data.phone,
      data.verification_status,
    ]
  );

  return rows[0];
};

// FIND BY ID
exports.findById = async (id) => {
  const { rows } = await db.query(
    `SELECT * FROM beneficiaries WHERE id=$1 AND deleted_at IS NULL`,
    [id]
  );

  return rows[0];
};

// FIND ALL (filters)
exports.findAll = async (filters = {}) => {
  let q = `SELECT * FROM beneficiaries WHERE deleted_at IS NULL`;
  let v = [];

  if (filters.verification_status) {
    v.push(filters.verification_status);
    q += ` AND verification_status=$${v.length}`;
  }

  const { rows } = await db.query(q, v);
  return rows;
};

// VERIFY
exports.verify = async (id, data) => {
  const { rows } = await db.query(
    `UPDATE beneficiaries
     SET verification_status=$1, verified_by_id=$2
     WHERE id=$3
     RETURNING *`,
    [data.verification_status, data.verified_by_id, id]
  );

  return rows[0];
};

// UPDATE
exports.update = async (id, data) => {
  const { rows } = await db.query(
    `UPDATE beneficiaries
     SET name = COALESCE($1, name),
         age = COALESCE($2, age),
         gender = COALESCE($3, gender),
         address = COALESCE($4, address),
         phone = COALESCE($5, phone),
         updated_at = NOW()
     WHERE id=$6
     RETURNING *`,
    [data.name, data.age, data.gender, data.address, data.phone, id]
  );

  return rows[0];
};

// SOFT DELETE
exports.softDelete = async (id) => {
  const { rows } = await db.query(
    `UPDATE beneficiaries
     SET deleted_at = NOW()
     WHERE id=$1
     RETURNING *`,
    [id]
  );

  return rows[0];
};