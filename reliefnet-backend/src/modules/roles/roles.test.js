const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Roles Module', () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM roles WHERE name LIKE 'test_%'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM roles WHERE name LIKE 'test_%'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should create a new role', async () => {
    const res = await request(app)
      .post('/roles/create')
      .send({
        name: 'test_role',
        description: 'Test role for automated tests'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('test_role');
  });

  it('should list roles', async () => {
    const res = await request(app).get('/roles');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});