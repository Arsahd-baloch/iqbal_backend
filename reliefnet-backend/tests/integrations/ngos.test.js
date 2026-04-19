const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');

// ================= HELPERS =================
const createUser = async (user) => {
  const registerRes = await request(app).post('/api/auth/register').send(user);
  
  if (registerRes.statusCode !== 201) {
    throw new Error(`Registration failed: ${registerRes.body.error}`);
  }

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: user.password });

  if (login.statusCode !== 200) {
    throw new Error(`Login failed: ${login.body.error}`);
  }

  return login.body.token;
};

const createNgo = async (token, overrides = {}) => {
  const res = await request(app)
    .post('/api/ngos')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Helping Hands',
      registration_number: `REG${Math.random().toString(36).substr(2, 9)}`,
      address: 'Somewhere',
      contact_info: { phone: '123456789' },
      ...overrides
    });

  if (res.statusCode !== 201) {
    throw new Error(`NGO creation failed: ${res.body.error}`);
  }

  return res.body;
};

// ================= TEST SUITE =================
describe('NGO MODULE - CLEAN & ISOLATED TESTS', () => {
  const adminUser = {
    name: 'Admin',
    email: 'admin@ngo.com',
    password: 'Password123!',
    role: 'admin'
  };

  const normalUser = {
    name: 'User',
    email: 'user@ngo.com',
    password: 'Password123!',
    role: 'donor'
  };

  // ================= SETUP =================
  let adminToken;
  let userToken;

  beforeEach(async () => {
    // Create fresh users before each test
    adminToken = await createUser(adminUser);
    userToken = await createUser(normalUser);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM ngos');
    // Don't delete users here - let the global db.setup.js handle it
  });

  // ================= CREATE =================
  it('should allow authenticated user to create NGO', async () => {
    const ngo = await createNgo(userToken);

    expect(ngo).toHaveProperty('id');
    expect(ngo.name).toBe('Helping Hands');
    expect(ngo.verification_status).toBe('PENDING');
  });

  it('should reject NGO creation without token', async () => {
    const res = await request(app)
      .post('/api/ngos')
      .send({
        name: 'Helping Hands',
        registration_number: 'REG123',
        address: 'Somewhere',
        contact_info: { phone: '123456789' }
      });

    expect(res.statusCode).toBe(401);
  });

  // ================= GET =================
  it('should return only VERIFIED NGOs for public users', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app).get('/api/ngos');

    // pending NGO should NOT appear
    expect(res.body.find(n => n.id === ngo.id)).toBeUndefined();
  });

  it('admin should see all NGOs including pending', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .get('/api/ngos')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.find(n => n.id === ngo.id)).toBeDefined();
  });

  // ================= VERIFY =================
  it('admin can verify NGO', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .patch(`/api/ngos/${ngo.id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'VERIFIED' });

    expect(res.statusCode).toBe(200);
    expect(res.body.verification_status).toBe('VERIFIED');
  });

  it('user cannot verify NGO', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .patch(`/api/ngos/${ngo.id}/verify`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'VERIFIED' });

    expect(res.statusCode).toBe(403);
  });

  it('should reject invalid verification status', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .patch(`/api/ngos/${ngo.id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'INVALID' });

    expect(res.statusCode).toBe(400);
  });

  it('should return 404 for non-existent NGO verify', async () => {
    const res = await request(app)
      .patch('/api/ngos/999999/verify')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'VERIFIED' });

    expect(res.statusCode).toBe(404);
  });

  // ================= UPDATE =================
  it('owner can update NGO', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .patch(`/api/ngos/${ngo.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Updated NGO' });

    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Updated NGO');
  });

  it('non-owner cannot update NGO', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .patch(`/api/ngos/${ngo.id}`)
      .set('Authorization', `Bearer ${adminToken}`) // admin is NOT owner
      .send({ name: 'Hack NGO' });

    expect(res.statusCode).toBe(403);
  });

  // ================= DELETE =================
  it('admin can delete NGO', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .delete(`/api/ngos/${ngo.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('user cannot delete NGO', async () => {
    const ngo = await createNgo(userToken);

    const res = await request(app)
      .delete(`/api/ngos/${ngo.id}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('should return 404 when deleting non-existent NGO', async () => {
    const res = await request(app)
      .delete('/api/ngos/999999')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(404);
  });

  it('should not return deleted NGOs', async () => {
    const ngo = await createNgo(userToken);

    await request(app)
      .delete(`/api/ngos/${ngo.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app).get('/api/ngos');

    expect(res.body.find(n => n.id === ngo.id)).toBeUndefined();
  });
});