const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('NGOs Module', () => {
  let ngoId;

  beforeAll(async () => {
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO%'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO%'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should create a new NGO', async () => {
    const userRes = await request(app)
      .post('/users/register')
      .send({
        name: 'NGO Creator',
        email: 'test_ngo_creator@reliefnet.com',
        password: 'Password123!'
      });

    const ngoRes = await request(app)
      .post('/ngos/create')
      .send({
        name: 'Test NGO One',
        registration_number: 'NGO-12345',
        address: '123 Charity Blvd',
        contact_info: { email: 'hello@testngo.org', phone: '+10000000000' },
        created_by: userRes.body.id
      });

    expect(ngoRes.statusCode).toBe(201);
    expect(ngoRes.body).toHaveProperty('id');
    expect(ngoRes.body.name).toBe('Test NGO One');
    ngoId = ngoRes.body.id;
  });

  it('should list NGOs', async () => {
    const res = await request(app).get('/ngos');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should fetch NGO by ID', async () => {
    const res = await request(app).get(`/ngos/${ngoId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(ngoId);
  });
});