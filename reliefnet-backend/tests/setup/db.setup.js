const pool = require('../../src/config/db');

beforeAll(async () => {
  // seed roles safely
  await pool.query(`
    INSERT INTO roles (name)
    VALUES ('donor'), ('beneficiary'), ('admin'), ('ngo_admin'), ('volunteer')
    ON CONFLICT (name) DO NOTHING;
  `);
});

afterEach(async () => {
  // SAFE ORDER (child → parent)

  await pool.query(`DELETE FROM security_logs`);
  await pool.query(`DELETE FROM login_history`);
  await pool.query(`DELETE FROM audit_logs`);

  await pool.query(`DELETE FROM beneficiaries`);
  await pool.query(`DELETE FROM volunteers`);

  await pool.query(`DELETE FROM user_roles`);
  await pool.query(`DELETE FROM users`);
});

// The global Jest teardown closes the pool.
// Avoid ending the pool here so shared test setup stays stable.