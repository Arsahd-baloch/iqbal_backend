const { insertRole, insertUserRole } = require('./roles.model');

async function addRole({ name, description }) {
  const role = await insertRole({ name, description });
  return role;
}

async function addUserRole({ user_id, role_id }) {
  const assignment = await insertUserRole({ user_id, role_id });
  return assignment;
}

module.exports = { addRole, addUserRole };