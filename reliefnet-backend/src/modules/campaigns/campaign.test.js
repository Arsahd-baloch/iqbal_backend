const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Campaigns Module', () => {
  let userId;
  let ngoId;
  let campaignId;

  beforeAll(async () => {
    await pool.query("DELETE FROM campaigns WHERE title LIKE 'Test Campaign %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM campaigns WHERE title LIKE 'Test Campaign %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should create a new campaign', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Campaign Owner',
      email: 'test_campaign_owner@reliefnet.com',
      password: 'Password123!'
    });
    userId = userRes.body.id;

    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Test NGO Campaign',
      registration_number: 'NGO-54321',
      address: '456 Support Ave',
      contact_info: { email: 'info@campaignngo.org', phone: '+11111111111' },
      created_by: userId
    });
    ngoId = ngoRes.body.id;

    const res = await request(app).post('/campaigns/create').send({
      title: 'Test Campaign #1',
      description: 'Campaign test description',
      ngo_id: ngoId,
      created_by: userId,
      donation_type: 'money',
      start_date: '2026-04-01T00:00:00Z',
      end_date: '2026-04-30T23:59:59Z',
      status: 'DRAFT'
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Test Campaign #1');
    campaignId = res.body.id;
  });

  it('should fetch active campaigns', async () => {
    const res = await request(app).get('/campaigns/active');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should fetch campaign by ID', async () => {
    const res = await request(app).get(`/campaigns/${campaignId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(campaignId);
  });
});