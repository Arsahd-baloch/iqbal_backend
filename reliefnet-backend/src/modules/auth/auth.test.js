const request = require('supertest');
const app = require('../../index');

describe('Auth Module', () => {

  it('should register a new user', async () => {

    const res = await request(app).post('/auth/register').send({
      name: 'Test User',
      email: 'testuser@gmail.com',
      password: '123456'
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('message');
  });

});

it('should login user and return token', async () => {

  const res = await request(app).post('/auth/login').send({
    email: 'testuser@gmail.com',
    password: '123456'
  });

  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveProperty('token');
});

it('should block user after too many failed logins', async () => {

  for (let i = 0; i < 5; i++) {
    await request(app).post('/auth/login').send({
      email: 'testuser@gmail.com',
      password: 'wrongpassword'
    });
  }

  const res = await request(app).post('/auth/login').send({
    email: 'testuser@gmail.com',
    password: '123456'
  });

  expect(res.statusCode).toBe(401);
});