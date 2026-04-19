const ngosService = require('./ngos.service');

async function createNgo(req, res) {
  try {
    const ngo = await ngosService.createNgo(req.body, req.user.id);
    return res.status(201).json(ngo);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}

async function getNgos(req, res) {
  try {
    const ngos = await ngosService.getNgos(req.user);
    return res.status(200).json(ngos);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getNgoById(req, res) {
  try {
    const ngo = await ngosService.getNgoById(req.params.id, req.user);
    return res.status(200).json(ngo);
  } catch (err) {
    return res.status(404).json({ error: err.message });
  }
}

async function updateNgo(req, res) {
  try {
    const ngo = await ngosService.updateNgo(
      req.params.id,
      req.body,
      req.user
    );
    return res.status(200).json(ngo);
  } catch (err) {
    const status = err.statusCode || 403;
    return res.status(status).json({ error: err.message });
  }
}

async function verifyNgo(req, res) {
  try {
    const ngo = await ngosService.verifyNgo(
      req.params.id,
      req.body.status,
      req.user
    );
    return res.status(200).json(ngo);
  } catch (err) {
    const status = err.statusCode || 400;
    return res.status(status).json({ error: err.message });
  }
}

async function deleteNgo(req, res) {
  try {
    await ngosService.deleteNgo(req.params.id, req.user);
    return res.status(200).json({ message: 'NGO deleted successfully' });
  } catch (err) {
    const status = err.statusCode || 400;
    return res.status(status).json({ error: err.message });
  }
}

module.exports = {
  createNgo,
  getNgos,
  getNgoById,
  updateNgo,
  verifyNgo,
  deleteNgo
};