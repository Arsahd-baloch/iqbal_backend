const { createDistributionRequest } = require('./distribution.service');

async function createDistribution(req, res) {
  try {
    const distribution = await createDistributionRequest(req.body);
    res.status(201).json(distribution);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { createDistribution };