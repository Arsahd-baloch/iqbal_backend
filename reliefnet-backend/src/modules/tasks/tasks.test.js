const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Tasks & Volunteers Module', () => {
  let campaignId;
  let volunteerId;

  beforeAll(async () => {
    await pool.query("DELETE FROM tasks WHERE description LIKE 'Test Task %'");
    await pool.query("DELETE FROM volunteers WHERE id IS NOT NULL");
    await pool.query("DELETE FROM campaigns WHERE title LIKE 'Test Campaign %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM tasks WHERE description LIKE 'Test Task %'");
    await pool.query("DELETE FROM volunteers WHERE id IS NOT NULL");
    await pool.query("DELETE FROM campaigns WHERE title LIKE 'Test Campaign %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should create a new task for a campaign', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Task Owner',
      email: 'test_task_owner@reliefnet.com',
      password: 'Password123!'
    });

    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Test NGO Tasks',
      registration_number: 'NGO-44556',
      address: '202 Action Dr',
      contact_info: { email: 'task@ngo.org', phone: '+14444444444' },
      created_by: userRes.body.id
    });

    const campaignRes = await request(app).post('/campaigns/create').send({
      title: 'Test Campaign Task',
      description: 'Task test',
      ngo_id: ngoRes.body.id,
      created_by: userRes.body.id,
      donation_type: 'money',
      start_date: '2026-04-01T00:00:00Z',
      end_date: '2026-04-30T23:59:59Z',
      status: 'ACTIVE'
    });
    campaignId = campaignRes.body.id;

    const res = await request(app).post('/tasks/create').send({
      campaign_id: campaignId,
      description: 'Test Task #1',
      start_time: '2026-04-05T08:00:00Z',
      end_time: '2026-04-05T17:00:00Z',
      status: 'PENDING',
      created_by: userRes.body.id
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
  });

  it('should create a volunteer record', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Volunteer User',
      email: 'test_volunteer@reliefnet.com',
      password: 'Password123!'
    });

    const res = await request(app).post('/volunteers/create').send({
      user_id: userRes.body.id,
      skills: 'Logistics, Packing',
      availability: 'Weekends'
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    volunteerId = res.body.id;
  });

  it('should list volunteers', async () => {
    const res = await request(app).get('/volunteers');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});