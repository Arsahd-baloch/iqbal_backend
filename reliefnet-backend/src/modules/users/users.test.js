const request = require('supertest');
const app = require('../../index'); // you will export app from index.js



describe('Users API', () => {
  it('should return 200 on root', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
  });
});

describe('Users Module', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/users/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.email).toBe('john@example.com');
  });
});

describe('Users Module - Login', () => {
  it('should login a registered user and return a JWT token', async () => {
    // First, create a user directly in DB for the test
    await request(app)
      .post('/users/register')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123!'
      });

    // Try logging in
    const res = await request(app)
      .post('/users/login')
      .send({
        email: 'jane@example.com',
        password: 'Password123!'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token'); // JWT token
  });
});