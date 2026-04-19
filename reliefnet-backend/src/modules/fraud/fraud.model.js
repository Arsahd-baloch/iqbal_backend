const db = require('../../config/db');

async function getFailedLoginUsers() {

  const result = await db.query(`
    SELECT user_id, COUNT(*) as failed_attempts
    FROM login_history
    WHERE success = false
    GROUP BY user_id
    HAVING COUNT(*) >= 5
  `);

  return result.rows;
}


// ================= CREATE FRAUD CASE =================
const createFraudCase = async ({
  user_id,
  entity_type,
  entity_id,
  reason,
  risk_score,
  metadata
}) => {

  let severity = 'LOW';

  if (risk_score >= 80) severity = 'CRITICAL';
  else if (risk_score >= 60) severity = 'HIGH';
  else if (risk_score >= 40) severity = 'MEDIUM';

  const res = await db.query(
    `
    INSERT INTO fraud_cases (
      user_id,
      related_entity_type,
      related_entity_id,
      reason,
      severity,
      risk_score,
      metadata
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *
    `,
    [user_id, entity_type, entity_id, reason, severity, risk_score, metadata]
  );

  return res.rows[0];
};

module.exports = {
  createFraudCase,
  getFailedLoginUsers
};

