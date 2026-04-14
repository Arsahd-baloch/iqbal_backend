const { insertBeneficiary, getActiveBeneficiariesFromDB } = require('./beneficiaries.model');

async function addBeneficiary(data) {
  return await insertBeneficiary(data);
}

async function fetchActiveBeneficiaries() {
  return await getActiveBeneficiariesFromDB();
}

module.exports = { addBeneficiary, fetchActiveBeneficiaries };