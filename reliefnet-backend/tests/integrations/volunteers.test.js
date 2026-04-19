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
      title: 'Volunteer Campaign',
      description: 'Test campaign',
      donation_type: 'VOLUNTEER',
      status: 'ACTIVE',
      goal_amount: 1000
    });

  return res.body;
};

const createTask = async (token, campaign_id) => {
  const res = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${token}`)
    .send({
      campaign_id,
      description: 'Distribute food packs',
      start_time: new Date(),
      end_time: new Date(Date.now() + 86400000)
    });

  return res.body.data;
};

// ================= TEST SUITE =================

describe('VOLUNTEER MODULE - FULL FLOW', () => {
  let volunteerUser, ngoUser;
  let volunteerToken, ngoToken;
  let campaign, task;

  // ================= SETUP =================
  beforeEach(async () => {
    volunteerUser = {
      name: 'Volunteer User',
      email: `vol${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'volunteer'
    };

    ngoUser = {
      name: 'NGO Admin',
      email: `ngo${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'ngo_admin'
    };

    volunteerToken = await createUser(volunteerUser);
    ngoToken = await createUser(ngoUser);

    campaign = await createCampaign(ngoToken);
    task = await createTask(ngoToken, campaign.id);
  });

  // ================= CLEANUP =================
  afterEach(async () => {
    await pool.query('DELETE FROM volunteer_tasks');
    await pool.query('DELETE FROM volunteers');
    await pool.query('DELETE FROM tasks');
    await pool.query('DELETE FROM campaigns');
  });

  // ================= CREATE VOLUNTEER =================
  it('should create volunteer profile', async () => {
    const res = await request(app)
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Logistics, Distribution',
        availability: 'Weekends'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.skills).toBe('Logistics, Distribution');
  });

  // ================= GET VOLUNTEER =================
  it('should get volunteer profile', async () => {
    const created = await request(app)
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Logistics',
        availability: 'Full-time'
      });

    const id = created.body.data.id;

    const res = await request(app)
      .get(`/api/volunteers/${id}`)
      .set('Authorization', `Bearer ${volunteerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  // ================= UPDATE VOLUNTEER =================
  it('should update volunteer profile', async () => {
    const created = await request(app)
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Basic',
        availability: 'Weekdays'
      });

    const id = created.body.data.id;

    const res = await request(app)
      .patch(`/api/volunteers/${id}`)
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Advanced Logistics'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.skills).toBe('Advanced Logistics');
  });

  // ================= ASSIGN TASK =================
  it('should assign task to volunteer', async () => {
    const volunteer = await request(app)
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Distribution',
        availability: 'Any'
      });

    const res = await request(app)
      .post(`/api/volunteers/${volunteer.body.data.id}/tasks`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        task_id: task.id
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.volunteer_id).toBe(volunteer.body.data.id);
  });

  // ================= GET TASKS =================
  it('should get volunteer tasks', async () => {
    const volunteer = await request(app)
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Helper',
        availability: 'Any'
      });

    await request(app)
      .post(`/api/volunteers/${volunteer.body.data.id}/tasks`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({ task_id: task.id });

    const res = await request(app)
      .get(`/api/volunteers/${volunteer.body.data.id}/tasks`)
      .set('Authorization', `Bearer ${volunteerToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  // ================= DELETE TASK =================
  it('should remove task from volunteer', async () => {
    const volunteer = await request(app)
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({
        skills: 'Helper',
        availability: 'Any'
      });

    await request(app)
      .post(`/api/volunteers/${volunteer.body.data.id}/tasks`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({ task_id: task.id });

    const res = await request(app)
      .delete(`/api/volunteers/${volunteer.body.data.id}/tasks/${task.id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Task removed');
  });
});