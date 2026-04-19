const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');

// ================= HELPERS =================

const createUser = async (user) => {
  const register = await request(app)
    .post('/api/auth/register')
    .send(user);

  if (register.statusCode !== 201) {
    throw new Error('Register failed');
  }

  const login = await request(app)
    .post('/api/auth/login')
    .send({
      email: user.email,
      password: user.password
    });

  if (login.statusCode !== 200) {
    throw new Error('Login failed');
  }

  return login.body.token;
};

const createCampaign = async (token) => {
  const res = await request(app)
    .post('/api/campaigns/create')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Food Drive Campaign',
      description: 'Help people',
      donation_type: 'VOLUNTEER',
      status: 'ACTIVE',
      goal_amount: 1000
    });

  return res.body;
};

// ================= TEST SUITE =================

describe('TASKS MODULE - FULL FLOW', () => {
  let ngoToken;
  let adminToken;
  let campaign;

  // ================= SETUP =================
  beforeEach(async () => {
    ngoToken = await createUser({
      name: 'NGO Admin',
      email: `ngo${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'ngo_admin'
    });

    adminToken = await createUser({
      name: 'Admin',
      email: `admin${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'admin'
    });

    campaign = await createCampaign(ngoToken);
  });

  // ================= CLEANUP =================
  afterEach(async () => {
    await pool.query('DELETE FROM tasks');
    await pool.query('DELETE FROM campaigns');
  });

  // ================= CREATE TASK =================
  it('should create a task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Distribute food packs',
        start_time: new Date(),
        end_time: new Date(Date.now() + 3600000)
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.description).toBe('Distribute food packs');
  });

  it('should reject task creation without auth', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({
        campaign_id: campaign.id,
        description: 'Test Task'
      });

    expect(res.statusCode).toBe(401);
  });

  // ================= GET TASKS =================
  it('should get all tasks', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Task 1'
      });

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should filter tasks by campaign_id', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Filtered Task'
      });

    const res = await request(app)
      .get(`/api/tasks?campaign_id=${campaign.id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('should filter tasks by status', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Pending Task'
      });

    const res = await request(app)
      .get(`/api/tasks?status=PENDING`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  // ================= GET BY ID =================
  it('should get task by id', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Single Task'
      });

    const id = created.body.data.id;

    const res = await request(app)
      .get(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  it('should return 404 for invalid task', async () => {
    const res = await request(app)
      .get('/api/tasks/999999')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(404);
  });

  // ================= UPDATE TASK =================
  it('should update task', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Old Task'
      });

    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        description: 'Updated Task'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.description).toBe('Updated Task');
  });

  // ================= DELETE TASK =================
  it('should delete task (soft delete)', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        description: 'Delete Me'
      });

    const id = created.body.data.id;

    const res = await request(app)
      .delete(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);

    const check = await request(app)
      .get(`/api/tasks/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(check.statusCode).toBe(404);
  });
});