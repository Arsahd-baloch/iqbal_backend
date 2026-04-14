const { addRole, addUserRole } = require('./roles.service');

async function createRole(req, res) {
  try {
    const role = await addRole(req.body);
    res.status(201).json(role);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function assignRole(req, res) {
  try {
    const assignment = await addUserRole(req.body);
    res.status(201).json(assignment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { createRole, assignRole };