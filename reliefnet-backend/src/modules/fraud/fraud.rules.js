// simple rule engine (expandable)

const evaluateDonation = (payload) => {
  let score = 0;
  let reasons = [];

  // 🚨 Rule 1: Large donation
  if (payload.amount > 100000) {
    score += 50;
    reasons.push('Large donation amount');
  }

  // 🚨 Rule 2: Too many donations quickly
  if (payload.recent_donations_count > 5) {
    score += 30;
    reasons.push('High frequency donations');
  }

  return { score, reasons };
};

const evaluateLogin = (payload) => {
  let score = 0;
  let reasons = [];

  // 🚨 Rule: multiple failed logins
  if (payload.failed_attempts > 5) {
    score += 40;
    reasons.push('Multiple failed logins');
  }

  return { score, reasons };
};

module.exports = {
  evaluateDonation,
  evaluateLogin
};