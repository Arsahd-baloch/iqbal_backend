const { addNGO, fetchActiveNGOs } = require('./ngos.service');

async function createNGO(req, res) {
  try {
    const ngo = await addNGO(req.body);
    res.status(201).json(ngo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function getActiveNGOs(req, res) {
  try {
    const ngos = await fetchActiveNGOs();
    res.status(200).json(ngos);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { createNGO, getActiveNGOs };