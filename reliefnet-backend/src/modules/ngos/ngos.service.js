const { insertNGO, selectActiveNGOs } = require('./ngos.model');

async function addNGO({ name, registration_number, address, contact_info, created_by }) {
  const ngo = await insertNGO({ name, registration_number, address, contact_info, created_by });
  return ngo;
}

async function fetchActiveNGOs() {
  const ngos = await selectActiveNGOs();
  return ngos;
}

module.exports = { addNGO, fetchActiveNGOs };