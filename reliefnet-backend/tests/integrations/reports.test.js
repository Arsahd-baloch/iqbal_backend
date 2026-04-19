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
      registration_number: `REG-${Date.now()}`,
      address: 'Somewhere',
      contact_info: { phone: '123456789' }
    });

  if (res.statusCode !== 201) {
    throw new Error(`NGO creation failed: ${res.body.error}`);
  }

  return res.body;
};

// ================= REPORT GENERATOR =================
const generateReport = async (token, overrides = {}) => {
  const res = await request(app)
    .post('/api/reports')
    .set('Authorization', `Bearer ${token}`)
    .send({
      report_type: 'MONTHLY',
      filters: {
        scope: 'ALL'
      },
      data_json: {
        total_donations: 5000,
        total_campaigns: 3,
        active_volunteers: 12,
        inventory_usage: 60
      },
      ...overrides
    });

  if (res.statusCode !== 201) {
    throw new Error(`Report generation failed: ${res.body.error}`);
  }

  return res.body;
};

// ================= TEST SUITE =================
describe('REPORTS MODULE - CLEAN ISOLATED TESTS', () => {
  const adminUser = {
    name: 'Admin',
    email: 'admin@reports.com',
    password: 'Password123!',
    role: 'admin'
  };

  const ngoUser = {
    name: 'NGO Admin',
    email: 'ngo@reports.com',
    password: 'Password123!',
    role: 'ngo_admin'
  };

  const donorUser = {
    name: 'Donor',
    email: 'donor@reports.com',
    password: 'Password123!',
    role: 'donor'
  };

  let adminToken;
  let ngoToken;
  let donorToken;

  // ================= SETUP =================
  beforeEach(async () => {
    adminToken = await createUser(adminUser);
    ngoToken = await createUser(ngoUser);
    donorToken = await createUser(donorUser);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM reports');
    await pool.query('DELETE FROM ngos');
  });

  // ================= CREATE REPORT =================
  it('should allow admin to generate report', async () => {
    const report = await generateReport(adminToken);

    expect(report).toHaveProperty('id');
    expect(report.report_type).toBe('MONTHLY');
    expect(report.data_json).toHaveProperty('total_donations');
  });

  it('should allow NGO admin to generate report', async () => {
    const report = await generateReport(ngoToken);

    expect(report).toHaveProperty('id');
    expect(report.report_type).toBe('MONTHLY');
  });

  it('should reject report creation without auth', async () => {
    const res = await request(app)
      .post('/api/reports')
      .send({
        report_type: 'DAILY',
        data_json: {}
      });

    expect(res.statusCode).toBe(401);
  });

  it('should reject donor from creating reports', async () => {
    const res = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        report_type: 'MONTHLY',
        data_json: {}
      });

    expect(res.statusCode).toBe(403);
  });

  // ================= LIST REPORTS =================
  it('should list all reports for admin', async () => {
    await generateReport(adminToken);
    await generateReport(adminToken);

    const res = await request(app)
      .get('/api/reports')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.meta).toHaveProperty('total');
  });

  it('should support pagination', async () => {
    await generateReport(adminToken);
    await generateReport(adminToken);
    await generateReport(adminToken);

    const res = await request(app)
      .get('/api/reports?page=1&limit=2')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(2);
    expect(res.body.meta.page).toBe(1);
  });

  it('should support filtering by report_type', async () => {
    await generateReport(adminToken, { report_type: 'DAILY' });
    await generateReport(adminToken, { report_type: 'MONTHLY' });

    const res = await request(app)
      .get('/api/reports?report_type=DAILY')
      .set('Authorization', `Bearer ${adminToken}`);

    const allDaily = res.body.data.every(r => r.report_type === 'DAILY');

    expect(allDaily).toBe(true);
  });

  // ================= GET BY ID =================
  it('should fetch report by id', async () => {
    const report = await generateReport(adminToken);

    const res = await request(app)
      .get(`/api/reports/${report.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(report.id);
  });

  it('should return 404 for invalid report', async () => {
    const res = await request(app)
      .get('/api/reports/999999')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // ================= ACCESS CONTROL =================
  it('should prevent donor from accessing reports list', async () => {
    const res = await request(app)
      .get('/api/reports')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('should prevent unauthenticated access', async () => {
    const res = await request(app)
      .get('/api/reports');

    expect(res.statusCode).toBe(401);
  });

  // ================= DATA VALIDATION =================
  it('should store report data_json correctly', async () => {
    const payload = {
      total_donations: 10000,
      campaigns: 5,
      volunteers: 20
    };

    const report = await generateReport(adminToken, {
      data_json: payload
    });

    expect(report.data_json.total_donations).toBe(10000);
    expect(report.data_json.campaigns).toBe(5);
  });

  // ================= EDGE CASE =================
  it('should handle empty filters gracefully', async () => {
    const report = await generateReport(adminToken, {
      filters: {}
    });

    expect(report).toHaveProperty('id');
  });
});