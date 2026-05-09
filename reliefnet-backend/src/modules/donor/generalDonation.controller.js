// controllers/generalDonation.controller.js
const asyncHandler = require('express-async-handler');
const service = require('./generalDonation.service');
const { createDonationSchema } = require('./generalDonation.validation');

// POST /api/general-donations

exports.createDonation = asyncHandler(async (req, res) => {
  const isGuest = !req.user;

const { proof_image, ...bodyWithoutImage } = req.body;
  const { error, value } = createDonationSchema.validate(bodyWithoutImage, {
    context: { isGuest },
    stripUnknown: true,   // ← ADD THIS — removes unknown/extra fields
    abortEarly: false,    // ← shows all errors at once
  });
  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  const result = await service.createDonation({
    ...value,
    donor_id: req.user?.id || null,
    proof_image: req.files?.[0]?.path || null,
  });

  res.status(201).json({ success: true, data: result });
});

// GET /api/general-donations (admin)
exports.getAllDonations = asyncHandler(async (req, res) => {
  const result = await service.getAllDonations();
  res.json({ success: true, data: result });
});

// GET /api/general-donations/my (logged in donor)
exports.getMyDonations = asyncHandler(async (req, res) => {
  const result = await service.getMyDonations(req.user.id);
  res.json({ success: true, data: result });
});

// GET /api/general-donations/:id
exports.getDonationById = asyncHandler(async (req, res) => {
  const result = await service.getDonationById(Number(req.params.id));
  res.json({ success: true, data: result });
});

// DELETE /api/general-donations/:id (admin)
exports.deleteDonation = asyncHandler(async (req, res) => {
  const result = await service.deleteDonation(Number(req.params.id));
  res.json({ success: true, data: result });
});