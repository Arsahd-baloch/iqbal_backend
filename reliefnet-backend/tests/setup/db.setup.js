const pool = require('../../src/config/db');

beforeAll(async () => {
  // seed roles
  await pool.query(`
    INSERT INTO roles (name)
    VALUES ('donor'), ('beneficiary'), ('admin')
    ON CONFLICT (name) DO NOTHING;
  `);
});

afterEach(async () => {
  await pool.query('DELETE FROM security_logs');
  await pool.query('DELETE FROM beneficiaries');
  await pool.query('DELETE FROM user_roles');
  await pool.query('DELETE FROM users');
});

afterAll(async () => {
  await pool.end();
});