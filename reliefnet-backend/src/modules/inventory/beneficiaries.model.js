const pool = require('../../config/db');

async function insertBeneficiary({
  name,
  age,
  gender,
  address,
  phone
}) {

  const result = await pool.query(
    `INSERT INTO beneficiaries
     (name, age, gender, address, phone)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id, name, verification_status`,
    [name, age, gender, address, phone]
  );

  return result.rows[0];
}

async function getActiveBeneficiariesFromDB() {
  const result = await pool.query(
    `SELECT * FROM active_beneficiaries`
  );
  return result.rows;
}

module.exports = { insertBeneficiary, getActiveBeneficiariesFromDB };