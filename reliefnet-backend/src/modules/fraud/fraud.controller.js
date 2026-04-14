const { detectSuspiciousLogins } = require('./fraud.service');

async function checkSuspiciousLogins(req, res) {
  try {
    const result = await detectSuspiciousLogins();
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = { checkSuspiciousLogins };