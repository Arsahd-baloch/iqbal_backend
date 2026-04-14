const { createDeliveryVerification } = require('./delivery.service');

async function verifyDelivery(req, res) {
  try {
    const result = await createDeliveryVerification(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { verifyDelivery };