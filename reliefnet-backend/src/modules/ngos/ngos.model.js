const pool = require('../../config/db');

async function insertNGO({ name, registration_number, address, contact_info, created_by }) {
  const result = await pool.query(
    `INSERT INTO ngos (name, registration_number, address, contact_info, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, verification_status`,
    [name, registration_number, address, contact_info, created_by]
  );
  return result.rows[0];
}

async function selectActiveNGOs() {
  const result = await pool.query(
    `SELECT * FROM active_ngos`
  );
  return result.rows;
}

module.exports = { insertNGO, selectActiveNGOs };