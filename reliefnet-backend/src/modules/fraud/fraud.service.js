const { getFailedLoginUsers } = require('./fraud.model');

async function detectSuspiciousLogins() {

  const suspicious = await getFailedLoginUsers();

  return {
    suspicious_users: suspicious
  };
}

module.exports = { detectSuspiciousLogins };