const request = require('supertest');
const app = require('../helpers/testApp'); // your express app
const pool = require('../../src/config/db');

describe('AUTH MODULE - FULL COVERAGE', () => {

  const baseUser = {
    name: 'Test User',
    email: 'test@reliefnet.com',
    password: 'Password123!',
    role: 'donor'
  };

  // ================= REGISTER =================
  it('should register donor successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(baseUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(baseUser.email);
    expect(res.body.user.status).toBe('ACTIVE');
  });

  it('should reject duplicate email', async () => {
    await request(app).post('/api/auth/register').send(baseUser);

    const res = await request(app)
      .post('/api/auth/register')
      .send(baseUser);

    expect(res.statusCode).toBe(400);
  });

  it('should reject invalid role', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...baseUser, email: 'x@x.com', role: 'invalid' });

    expect(res.statusCode).toBe(400);
  });

  it('should create beneficiary profile', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        ...baseUser,
        email: 'beneficiary@test.com',
        role: 'beneficiary'
      });

    const dbRes = await pool.query(
      'SELECT * FROM beneficiaries WHERE user_id=$1',
      [res.body.user.id]
    );

    expect(dbRes.rows.length).toBe(1);
  });

  it('should hash password (not plain)', async () => {
    await request(app)
      .post('/api/auth/register')
      .send(baseUser);

    const user = await pool.query(
      'SELECT password_hash FROM users WHERE email=$1',
      [baseUser.email]
    );

    expect(user.rows.length).toBe(1);
    expect(user.rows[0].password_hash).not.toBe(baseUser.password);
  });

  it('should assign role in user_roles table', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(baseUser);

    const role = await pool.query(
      'SELECT * FROM user_roles WHERE user_id=$1',
      [res.body.user.id]
    );

    expect(role.rows.length).toBe(1);
  });

  // ================= LOGIN =================
  it('should login successfully', async () => {
    await request(app).post('/api/auth/register').send(baseUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: baseUser.email,
        password: baseUser.password
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('should reject wrong password', async () => {
    await request(app).post('/api/auth/register').send(baseUser);

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: baseUser.email,
        password: 'wrong'
      });

    expect(res.statusCode).toBe(401);
  });

  it('should reject non-existent user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'fake@test.com',
        password: '123'
      });

    expect(res.statusCode).toBe(401);
  });

  it('should block user after 5 failed attempts', async () => {
    await request(app).post('/api/auth/register').send(baseUser);

    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/auth/login').send({
        email: baseUser.email,
        password: 'wrong'
      });
    }

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: baseUser.email,
        password: baseUser.password
      });

    expect(res.statusCode).toBe(401);
  });

  it('should reject non-active user', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        ...baseUser,
        email: 'pending@test.com',
        role: 'beneficiary'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'pending@test.com',
        password: baseUser.password
      });

    expect(res.statusCode).toBe(401);
  });

  // ================= /ME =================
  it('should return current user', async () => {
    await request(app).post('/api/auth/register').send(baseUser);

    const login = await request(app)
      .post('/api/auth/login')
      .send({
        email: baseUser.email,
        password: baseUser.password
      });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(baseUser.email);
  });

  it('should include role in /me', async () => {
    await request(app).post('/api/auth/register').send(baseUser);

    const login = await request(app)
      .post('/api/auth/login')
      .send({
        email: baseUser.email,
        password: baseUser.password
      });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(res.body.role).toBeDefined();
  });

  it('should reject /me without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('should reject invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token');

    expect(res.statusCode).toBe(401);
  });

});