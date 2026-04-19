const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');

// ================= HELPERS =================

const createUser = async (user) => {
  const register = await request(app).post('/api/auth/register').send(user);
  if (register.statusCode !== 201) throw new Error('Register failed');

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: user.password });

  return login.body.token;
};

// ================= TEST SUITE =================

describe('BENEFICIARIES MODULE - FULL FLOW', () => {
  let adminToken, ngoToken;

  beforeEach(async () => {
    adminToken = await createUser({
      name: 'Admin',
      email: `admin${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'admin'
    });

    ngoToken = await createUser({
      name: 'NGO',
      email: `ngo${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'ngo_admin'
    });
  });

  afterEach(async () => {
    await pool.query('DELETE FROM beneficiaries');
  });

  // ================= CREATE =================

  it('should create beneficiary', async () => {
    const res = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Ahmed',
        age: 30,
        gender: 'MALE',
        address: 'Lahore',
        phone: '123456789'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe('Ahmed');
    expect(res.body.data.verification_status).toBe('PENDING');
  });

  it('should reject invalid beneficiary', async () => {
    const res = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        age: 30
      });

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  // ================= GET =================

  it('should list beneficiaries', async () => {
    await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Ali',
        address: 'Karachi'
      });

    const res = await request(app)
      .get('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should filter by verification_status', async () => {
    await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Sara',
        address: 'Islamabad'
      });

    const res = await request(app)
      .get('/api/beneficiaries?verification_status=PENDING')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should get beneficiary by id', async () => {
    const create = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Hassan',
        address: 'Multan'
      });

    const id = create.body.data.id;

    const res = await request(app)
      .get(`/api/beneficiaries/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  it('should return 404 for invalid id', async () => {
    const res = await request(app)
      .get('/api/beneficiaries/999999')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(404);
  });

  // ================= VERIFY =================

  it('admin should verify beneficiary', async () => {
    const create = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Fatima',
        address: 'Faisalabad'
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/beneficiaries/${id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.verification_status).toBe('VERIFIED');
  });

  // ================= UPDATE =================

  it('should update beneficiary', async () => {
    const create = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Bilal',
        address: 'Rawalpindi'
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/beneficiaries/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Bilal Updated'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe('Bilal Updated');
  });

  // ================= DELETE =================

  it('should soft delete beneficiary', async () => {
    const create = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Delete Me',
        address: 'City'
      });

    const id = create.body.data.id;

    const del = await request(app)
      .delete(`/api/beneficiaries/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(del.statusCode).toBe(200);
  });

  it('should not return deleted beneficiary', async () => {
    const create = await request(app)
      .post('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        name: 'Ghost',
        address: 'Hidden'
      });

    const id = create.body.data.id;

    await request(app)
      .delete(`/api/beneficiaries/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app)
      .get('/api/beneficiaries')
      .set('Authorization', `Bearer ${ngoToken}`);

    const found = res.body.data.find(b => b.id === id);

    expect(found).toBeUndefined();
  });
});