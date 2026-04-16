const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Fraud Module', () => {
  let reporterId;

  beforeAll(async () => {
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.query("DELETE FROM fraud_cases WHERE id IS NOT NULL");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should allow a fraud report submission', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Fraud Reporter',
      email: 'test_fraud_reporter@reliefnet.com',
      password: 'Password123!'
    });
    reporterId = userRes.body.id;

    const res = await request(app).post('/fraud/report').send({
      entity_type: 'donation',
      entity_id: 1,
      severity: 'MEDIUM',
      status: 'OPEN',
      notes: 'Test suspected duplicate donation',
      reported_by: reporterId
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  it('should list fraud reports', async () => {
    const res = await request(app).get('/fraud');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should detect suspicious logins', async () => {

    const res = await request(app).get('/fraud/check-logins');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('suspicious_users');
  });
});