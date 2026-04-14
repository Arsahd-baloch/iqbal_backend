const request = require('supertest');
const app = require('../../index');



describe('NGOs Module', () => {
  it('should create a new NGO', async () => {
    // First, create a user who will be the creator
    const userRes = await request(app).post('/users/register').send({
      name: 'NGO Creator',
      email: 'ngo_creator@example.com',
      password: 'Password123!'
    });
    const userId = userRes.body.id;

    const res = await request(app)
      .post('/ngos/create')
      .send({
        name: 'Helping Hands',
        registration_number: 'HH-123456',
        address: '123 Charity St, City',
        contact_info: { email: 'contact@helpinghands.org', phone: '+1234567890' },
        created_by: userId
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.verification_status).toBe('PENDING');
  });

  it('should return active NGOs', async () => {
    const res = await request(app).get('/ngos/active');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});