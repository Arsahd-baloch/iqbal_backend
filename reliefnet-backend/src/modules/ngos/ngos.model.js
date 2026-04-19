const pool = require('../../config/db');

// CREATE
async function createNgo({
  name,
  registration_number,
  address,
  contact_info,
  created_by
}) {
  const res = await pool.query(
    `INSERT INTO ngos (
      name,
      registration_number,
      address,
      contact_info,
      created_by
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, name, registration_number, verification_status, created_at`,
    [name, registration_number, address, contact_info || {}, created_by]
  );

  return res.rows[0];
}

// PUBLIC VERIFIED LIST
async function findAllVerified() {
  const res = await pool.query(
    `SELECT id, name, address, verification_status, created_at
     FROM ngos
     WHERE verification_status = 'VERIFIED'
       AND deleted_at IS NULL
     ORDER BY created_at DESC`
  );

  return res.rows;
}

// ADMIN LIST
async function findAll() {
  const res = await pool.query(
    `SELECT *
     FROM ngos
     WHERE deleted_at IS NULL
     ORDER BY created_at DESC`
  );

  return res.rows;
}

// FIND BY ID
async function findById(id) {
  const res = await pool.query(
    `SELECT *
     FROM ngos
     WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );

  return res.rows[0];
}

// FIND BY CREATOR
async function findByCreator(userId) {
  const res = await pool.query(
    `SELECT *
     FROM ngos
     WHERE created_by = $1
       AND deleted_at IS NULL
     LIMIT 1`,
    [userId]
  );

  return res.rows[0];
}

// UPDATE (safe partial + JSON merge)
async function updateNgo(id, data) {
  const res = await pool.query(
    `UPDATE ngos
     SET name = COALESCE($1, name),
         address = COALESCE($2, address),
         contact_info = 
           CASE 
             WHEN $3::jsonb IS NOT NULL 
             THEN contact_info || $3::jsonb
             ELSE contact_info
           END,
         updated_at = NOW()
     WHERE id = $4 AND deleted_at IS NULL
     RETURNING id, name, address, contact_info, updated_at`,
    [data.name, data.address, data.contact_info, id]
  );

  return res.rows[0];
}

// VERIFY (state-controlled)
async function verifyNgo(id, status, verified_by) {
  const res = await pool.query(
    `UPDATE ngos
     SET verification_status = $1,
         verified_by_id = $2,
         updated_at = NOW()
     WHERE id = $3
       AND deleted_at IS NULL
     RETURNING id, verification_status`,
    [status, verified_by, id]
  );

  return res.rows[0];
}

// SOFT DELETE (safe)
async function softDeleteNgo(id) {
  const res = await pool.query(
    `UPDATE ngos
     SET deleted_at = NOW()
     WHERE id = $1
       AND deleted_at IS NULL
     RETURNING id`,
    [id]
  );

  return res.rows[0];
}

module.exports = {
  createNgo,
  findAllVerified,
  findAll,
  findById,
  findByCreator,
  updateNgo,
  verifyNgo,
  softDeleteNgo
};