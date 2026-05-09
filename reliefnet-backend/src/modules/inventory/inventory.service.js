const Inventory = require("./inventory.model");
const Ngo = require("../ngos/ngos.model");
const { validateItem } = require("./inventory.validation");
const { createError } = require('../../utils/httpError');

// CREATE
exports.createItem = async (data) => {
  validateItem(data);

// ✅ NGO should come from authenticated user (JWT middleware)
const ngoId = req.user.ngo_id;

if (!ngoId) {
  throw createError('NGO not linked to user', 401);
}

  return Inventory.create({
    ngo_id: ngoId,
    item_name: data.item_name,
    quantity: data.quantity,
    unit: data.unit,
    low_stock_alert: data.low_stock_alert || 0
  });
};

// GET ALL
exports.getItems = async (filters) => {
  return Inventory.findAll(filters);
};

// GET ONE
exports.getItemById = async (id) => {
  const item = await Inventory.findById(id);
  if (!item) throw createError("Item not found", 404);
  return item;
};

// UPDATE
exports.updateItem = async (id, data) => {
  const item = await Inventory.update(id, data);
  if (!item) throw createError('Item not found', 404);
  return item;
};

// DELETE
exports.deleteItem = async (id) => {
  const item = await Inventory.softDelete(id);
  if (!item) throw createError('Item not found', 404);
  return item;
};

// 🔥 FUTURE: Used by distribution
exports.checkStock = async (item_id, qty) => {
  const item = await Inventory.findById(item_id);

  if (!item) throw new Error("Item not found");
  if (item.quantity < qty) throw new Error("Insufficient stock");

  return item;
};

exports.deductStock = async (item_id, qty) => {
  return Inventory.deduct(item_id, qty);
};