const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Reports Module', () => {
  let generatorId;

  beforeAll(async () => {
    await pool.query("DELETE FROM reports WHERE generated_by IS NOT NULL AND generated_at > NOW() - INTERVAL '1 day'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM reports WHERE generated_by IS NOT NULL AND generated_at > NOW() - INTERVAL '1 day'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should generate a report', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Report Generator',
      email: 'test_report_generator@reliefnet.com',
      password: 'Password123!'
    });
    generatorId = userRes.body.id;

    const res = await request(app).post('/reports/generate').send({
      report_type: 'DAILY',
      filters: { region: 'all' },
      generated_by: generatorId,
      data_json: { total_campaigns: 1, total_donations: 1 }
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  it('should list reports', async () => {
    const res = await request(app).get('/reports');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should generate donation report', async () => {

    const res = await request(app).get('/reports/donations');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('total_donations');
    expect(res.body).toHaveProperty('successful_donations');
  });
});