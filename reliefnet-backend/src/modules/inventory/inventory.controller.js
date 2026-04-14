const { createInventoryItem } = require('./inventory.service');

async function addInventoryItem(req, res) {
  try {
    const item = await createInventoryItem(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { addInventoryItem };