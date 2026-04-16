const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Donations Module', () => {
  let donorId;
  let ngoId;
  let campaignId;

  beforeAll(async () => {
    await pool.query("DELETE FROM campaign_donations WHERE donor_email LIKE 'test_%'");
    await pool.query("DELETE FROM campaigns WHERE title LIKE 'Test Campaign %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM campaign_donations WHERE donor_email LIKE 'test_%'");
    await pool.query("DELETE FROM campaigns WHERE title LIKE 'Test Campaign %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should create a donation for a campaign', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Donation Donor',
      email: 'test_donor@reliefnet.com',
      password: 'Password123!'
    });
    donorId = userRes.body.id;

    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Test NGO Donation',
      registration_number: 'NGO-67890',
      address: '789 Relief St',
      contact_info: { email: 'donate@ngo.org', phone: '+12222222222' },
      created_by: donorId
    });
    ngoId = ngoRes.body.id;

    const campaignRes = await request(app).post('/campaigns/create').send({
      title: 'Test Campaign Donation',
      description: 'Donation test',
      ngo_id: ngoId,
      created_by: donorId,
      donation_type: 'money',
      start_date: '2026-04-01T00:00:00Z',
      end_date: '2026-04-30T23:59:59Z',
      status: 'ACTIVE'
    });
    campaignId = campaignRes.body.id;

    const res = await request(app).post('/donations/create').send({
      campaign_id: campaignId,
      donor_id: donorId,
      donation_type: 'money',
      amount: 250,
      donor_name: 'Donation Donor',
      donor_email: 'test_donor@reliefnet.com',
      message: 'Keep up the good work'
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.campaign_id).toBe(campaignId);
  });

  it('should list donations', async () => {
    const res = await request(app).get('/donations');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});