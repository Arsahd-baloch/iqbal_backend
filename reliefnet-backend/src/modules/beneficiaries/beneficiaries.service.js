const Beneficiary = require("./beneficiaries.model");
const { validateBeneficiary } = require("./beneficiary.validation");
const { createError } = require('../../utils/httpError');

// CREATE
exports.createBeneficiary = async (data) => {
  validateBeneficiary(data);

  return Beneficiary.create({
    name: data.name,
    age: data.age,
    gender: data.gender,
    address: data.address,
    phone: data.phone,
    verification_status: "PENDING",
  });
};

// GET ALL
exports.getBeneficiaries = async (filters) => {
  return Beneficiary.findAll(filters);
};

// GET ONE
exports.getBeneficiaryById = async (id) => {
  const b = await Beneficiary.findById(id);
  if (!b) throw createError("Beneficiary not found", 404);
  return b;
};

// VERIFY
exports.verifyBeneficiary = async (id, adminId) => {
  const result = await Beneficiary.verify(id, {
    verification_status: "VERIFIED",
    verified_by_id: adminId,
  });
  if (!result) throw createError("Beneficiary not found", 404);
  return result;
};

// UPDATE
exports.updateBeneficiary = async (id, data) => {
  const result = await Beneficiary.update(id, data);
  if (!result) throw createError("Beneficiary not found", 404);
  return result;
};

// DELETE (soft)
exports.deleteBeneficiary = async (id) => {
  const result = await Beneficiary.softDelete(id);
  if (!result) throw createError("Beneficiary not found", 404);
  return result;
};