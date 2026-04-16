const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Auth Module', () => {
  beforeAll(async () => {
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should register a new user via auth endpoint', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({
        name: 'Auth Test User',
        email: 'test_auth@reliefnet.com',
        password: 'Password123!'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.email).toBe('test_auth@reliefnet.com');
  });

  it('should login a registered user and return a token', async () => {
    await request(app)
      .post('/auth/register')
      .send({
        name: 'Auth Login User',
        email: 'test_auth_login@reliefnet.com',
        password: 'Password123!'
      });

    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'test_auth_login@reliefnet.com',
        password: 'Password123!'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(typeof res.body.token).toBe('string');
  });

  it('should reject invalid login credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'test_auth_login@reliefnet.com',
        password: 'WrongPassword'
      });

    expect(res.statusCode).toBe(401);
  });
});