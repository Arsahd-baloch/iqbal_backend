const { addBeneficiary, fetchActiveBeneficiaries } = require('./beneficiaries.service');

async function createBeneficiary(req, res) {
  try {
    const beneficiary = await addBeneficiary(req.body);
    res.status(201).json(beneficiary);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function getActiveBeneficiaries(req, res) {
  try {
    const beneficiaries = await fetchActiveBeneficiaries();
    res.status(200).json(beneficiaries);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { createBeneficiary, getActiveBeneficiaries };