const { v4: uuid } = require('uuid');

function buildUser(overrides = {}) {
  return {
    name: 'Test User',
    email: `test_${uuid()}@reliefnet.com`,
    password: 'Password123!',
    role: 'donor',
    ...overrides
  };
}

module.exports = { buildUser };