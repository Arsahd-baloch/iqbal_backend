const request = require('supertest');
const app = require('../../index');

describe('Campaigns Module', () => {
  it('should create a new campaign', async () => {
    // Create a user (creator)
    const userRes = await request(app).post('/users/register').send({
      name: 'Campaign Creator',
      email: 'campaign_creator@example.com',
      password: 'Password123!'
    });
    const userId = userRes.body.id;

    // Create an NGO
    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Charity Org',
      registration_number: 'CO-123456',
      address: '123 Charity Lane',
      contact_info: { email: 'contact@charity.org', phone: '+1234567890' },
      created_by: userId
    });
    const ngoId = ngoRes.body.id;

    // Create a campaign
    const res = await request(app)
      .post('/campaigns/create')
      .send({
        title: 'Feed the Hungry',
        description: 'Provide meals to those in need',
        ngo_id: ngoId,
        created_by: userId,
        donation_type: 'money',
        start_date: '2026-04-01T00:00:00Z',
        end_date: '2026-04-30T23:59:59Z',
        status: 'DRAFT'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Feed the Hungry');
  });

  it('should fetch active campaigns', async () => {
    const res = await request(app).get('/campaigns/active');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});