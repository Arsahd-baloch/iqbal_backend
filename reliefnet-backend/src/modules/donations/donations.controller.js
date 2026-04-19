const service = require("./donations.service");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

exports.createDonation = asyncHandler(async (req, res) => {
  const result = await service.createDonation({
    campaignId: Number(req.params.id),
    userId: req.user?.id,
    ...req.body,
  });

  res.status(201).json({ success: true, data: result });
});

exports.getDonations = asyncHandler(async (req, res) => {
  const result = await service.getDonations({
    campaign_id: req.query.campaign_id,
    status: req.query.status,
    donor_id: req.user?.id,
  });

  res.json({ success: true, data: result });
});

exports.getDonationById = asyncHandler(async (req, res) => {
  const result = await service.getDonationById(Number(req.params.id));
  res.json({ success: true, data: result });
});

exports.verifyDonation = asyncHandler(async (req, res) => {
  const result = await service.verifyDonation(
    Number(req.params.id),
    req.user.id
  );

  res.json({ success: true, message: "Verified", data: result });
});

exports.cancelDonation = asyncHandler(async (req, res) => {
  const result = await service.cancelDonation(Number(req.params.id));
  res.json({ success: true, message: "Cancelled", data: result });
});

exports.createTransaction = asyncHandler(async (req, res) => {
  const result = await service.createTransaction(
    Number(req.params.id),
    req.body
  );

  res.status(201).json({ success: true, data: result });
});

exports.getTransaction = asyncHandler(async (req, res) => {
  const result = await service.getTransaction(Number(req.params.id));
  res.json({ success: true, data: result });
});

exports.handleWebhook = asyncHandler(async (req, res) => {
  await service.handleWebhook(req.body);
  res.status(200).json({ received: true });
});


exports.getDonationTransactions = asyncHandler(async (req, res) => {
  const data = await service.getDonationTransactions(
    Number(req.params.id)
  );

  res.json({ success: true, data });
});