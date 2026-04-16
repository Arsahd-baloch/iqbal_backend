const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Admin Dashboard Module', () => {
  afterAll(async () => {
    await pool.end();
  });

  it('should return dashboard statistics', async () => {

    const res = await request(app).get('/admin/dashboard');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('total_users');
    expect(res.body).toHaveProperty('total_ngos');
    expect(res.body).toHaveProperty('active_campaigns');
    expect(res.body).toHaveProperty('total_donations');
  });

  it('should return all pending verifications', async () => {

    const res = await request(app).get('/admin/pending-verifications');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('pending_ngos');
    expect(res.body).toHaveProperty('pending_beneficiaries');
    expect(res.body).toHaveProperty('pending_donations');
  });

  it('should return recent activity', async () => {

    const res = await request(app).get('/admin/recent-activity');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('recent_logins');
    expect(res.body).toHaveProperty('recent_actions');
  });

  it('should return analytics data', async () => {

    const res = await request(app).get('/admin/analytics');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('donations_per_day');
    expect(res.body).toHaveProperty('users_per_day');
    expect(res.body).toHaveProperty('campaigns_per_day');
  });

  it('should block dashboard without token', async () => {

    const res = await request(app).get('/admin/dashboard');

    expect(res.statusCode).toBe(401);
  });
});