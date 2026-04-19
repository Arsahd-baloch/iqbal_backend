const service = require("./distribution.service");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// CREATE
exports.createRequest = asyncHandler(async (req, res) => {
  const data = await service.createRequest({
    ...req.body,
    created_by: req.user.id,
  });

  res.status(201).json({ success: true, data });
});

// GET ALL
exports.getRequests = asyncHandler(async (req, res) => {
  const data = await service.getRequests(req.query);

  res.json({ success: true, data });
});

// GET ONE
exports.getRequestById = asyncHandler(async (req, res) => {
  const data = await service.getRequestById(Number(req.params.id));

  res.json({ success: true, data });
});

// APPROVE
exports.approveRequest = asyncHandler(async (req, res) => {
  const data = await service.approveRequest(
    Number(req.params.id),
    req.user.id
  );

  res.json({ success: true, message: "Approved", data });
});

// REJECT
exports.rejectRequest = asyncHandler(async (req, res) => {
  const data = await service.rejectRequest(Number(req.params.id));

  res.json({ success: true, message: "Rejected", data });
});

// DELIVER
exports.markDelivered = asyncHandler(async (req, res) => {
  const data = await service.markDelivered(Number(req.params.id));

  res.json({ success: true, message: "Delivered", data });
});

// DELETE
exports.deleteRequest = asyncHandler(async (req, res) => {
  await service.deleteRequest(Number(req.params.id));

  res.json({ success: true, message: "Deleted" });
});