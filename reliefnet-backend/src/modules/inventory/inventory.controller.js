const service = require("./inventory.service");

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// CREATE
exports.createItem = asyncHandler(async (req, res) => {
  const data = await service.createItem({
    ...req.body,
    user_id: req.user.id
  });

  res.status(201).json({ success: true, data });
});

// GET ALL
exports.getItems = asyncHandler(async (req, res) => {
  const data = await service.getItems(req.query);

  res.json({ success: true, data });
});

// GET ONE
exports.getItemById = asyncHandler(async (req, res) => {
  const data = await service.getItemById(Number(req.params.id));

  res.json({ success: true, data });
});

// UPDATE
exports.updateItem = asyncHandler(async (req, res) => {
  const data = await service.updateItem(
    Number(req.params.id),
    req.body
  );

  res.json({ success: true, data });
});

// DELETE
exports.deleteItem = asyncHandler(async (req, res) => {
  await service.deleteItem(Number(req.params.id));

  res.json({ success: true, message: "Deleted" });
});