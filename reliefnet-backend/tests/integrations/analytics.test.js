const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');

// ================= HELPERS =================
const createUser = async (user) => {
  const registerRes = await request(app)
    .post('/api/auth/register')
    .send(user);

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

const createNgo = async (token) => {
  const res = await request(app)
    .post('/api/ngos')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Helping Hands',
      registration_number: `NGO-${Date.now()}`,
      address: 'Somewhere',
      contact_info: { phone: '123456789' }
    });

  if (res.statusCode !== 201) {
    throw new Error(`NGO creation failed: ${res.body.error}`);
  }

  return res.body;
};

const createCampaign = async (token, ngo_id) => {
  const res = await request(app)
    .post('/api/campaigns/create')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Flood Relief',
      description: 'Help people',
      ngo_id,
      donation_type: 'MONEY',
      goal_amount: 5000,
      status: 'ACTIVE'
    });

  if (res.statusCode !== 201) {
    throw new Error(`Campaign creation failed: ${res.body.error}`);
  }

  return res.body;
};

// ================= TEST SUITE =================
describe('ANALYTICS MODULE - ISOLATED TESTS', () => {
  const adminUser = {
    name: 'Admin',
    email: 'admin@analytics.com',
    password: 'Password123!',
    role: 'admin'
  };

  const ngoUser = {
    name: 'NGO Admin',
    email: 'ngo@analytics.com',
    password: 'Password123!',
    role: 'ngo_admin'
  };

  const donorUser = {
    name: 'Donor',
    email: 'donor@analytics.com',
    password: 'Password123!',
    role: 'donor'
  };

  let adminToken;
  let ngoToken;
  let donorToken;

  let ngo;
  let campaign;

  // ================= SETUP =================
  beforeEach(async () => {
    adminToken = await createUser(adminUser);
    ngoToken = await createUser(ngoUser);
    donorToken = await createUser(donorUser);

    ngo = await createNgo(ngoToken);
    campaign = await createCampaign(ngoToken, ngo.id);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM forecasts');
    await pool.query('DELETE FROM analytics_snapshots');
    await pool.query('DELETE FROM campaigns');
    await pool.query('DELETE FROM ngos');
  });

  // ================= DASHBOARD =================
  it('should return dashboard metrics for admin', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('total_donations');
    expect(res.body).toHaveProperty('total_campaigns');
    expect(res.body).toHaveProperty('total_ngos');
    expect(res.body).toHaveProperty('total_volunteers');
  });

  it('should allow NGO admin to access dashboard', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('should block donor from dashboard', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('should block unauthenticated dashboard access', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard');

    expect(res.statusCode).toBe(401);
  });

  // ================= SNAPSHOTS =================
  it('should return analytics snapshots', async () => {
    const res = await request(app)
      .get('/api/analytics/snapshots')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(res.body.meta).toHaveProperty('total');
  });

  it('should filter snapshots by module', async () => {
    const res = await request(app)
      .get('/api/analytics/snapshots?module=1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should support pagination for snapshots', async () => {
    const res = await request(app)
      .get('/api/analytics/snapshots?page=1&limit=5')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.meta.page).toBe(1);
    expect(res.body.data.length).toBeLessThanOrEqual(5);
  });

  it('should block donor from snapshots', async () => {
    const res = await request(app)
      .get('/api/analytics/snapshots')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(403);
  });

  // ================= FORECASTS =================
  it('should return forecasts list', async () => {
    const res = await request(app)
      .get('/api/analytics/forecasts')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
  });

  it('should filter forecasts by campaign_id', async () => {
    const res = await request(app)
      .get(`/api/analytics/forecasts?campaign_id=${campaign.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should support pagination for forecasts', async () => {
    const res = await request(app)
      .get('/api/analytics/forecasts?page=1&limit=10')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.meta).toHaveProperty('page');
  });

  it('should block donor from forecasts', async () => {
    const res = await request(app)
      .get('/api/analytics/forecasts')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(403);
  });

  // ================= EDGE CASES =================
  it('should handle empty snapshot result gracefully', async () => {
    await pool.query('DELETE FROM analytics_snapshots');

    const res = await request(app)
      .get('/api/analytics/snapshots')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('should handle empty forecasts gracefully', async () => {
    await pool.query('DELETE FROM forecasts');

    const res = await request(app)
      .get('/api/analytics/forecasts')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});