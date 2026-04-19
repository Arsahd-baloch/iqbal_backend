const service = require("./beneficiaries.service");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// CREATE
exports.createBeneficiary = asyncHandler(async (req, res) => {
  const result = await service.createBeneficiary({
    ...req.body,
    created_by: req.user.id,
  });

  res.status(201).json({ success: true, data: result });
});

// GET ALL
exports.getBeneficiaries = asyncHandler(async (req, res) => {
  const result = await service.getBeneficiaries(req.query);

  res.json({ success: true, data: result });
});

// GET ONE
exports.getBeneficiaryById = asyncHandler(async (req, res) => {
  const result = await service.getBeneficiaryById(Number(req.params.id));

  res.json({ success: true, data: result });
});

// VERIFY
exports.verifyBeneficiary = asyncHandler(async (req, res) => {
  const result = await service.verifyBeneficiary(
    Number(req.params.id),
    req.user.id
  );

  res.json({ success: true, message: "Verified", data: result });
});

// UPDATE
exports.updateBeneficiary = asyncHandler(async (req, res) => {
  const result = await service.updateBeneficiary(
    Number(req.params.id),
    req.body
  );

  res.json({ success: true, data: result });
});

// DELETE
exports.deleteBeneficiary = asyncHandler(async (req, res) => {
  await service.deleteBeneficiary(Number(req.params.id));

  res.json({ success: true, message: "Deleted" });
});