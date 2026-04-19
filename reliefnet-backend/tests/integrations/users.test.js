const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

let adminToken;
let userToken;
let adminId;
let userId;

const ADMIN_ROLE = 'admin';
const DONOR_ROLE = 'donor';

// =========================
// SETUP
// =========================
beforeEach(async () => {
  // clean users first (safe order minimal for setup)
  await pool.query(`DELETE FROM user_roles`);
  await pool.query(`DELETE FROM users`);

  const password = await bcrypt.hash('123456', 10);

  // =========================
  // CREATE ADMIN
  // =========================
  const adminRes = await pool.query(`
    INSERT INTO users (name, email, password_hash, status)
    VALUES ('Admin', 'admin@test.com', $1, 'ACTIVE')
    RETURNING id
  `, [password]);

  adminId = Number(adminRes.rows[0].id);

  await pool.query(`
    INSERT INTO user_roles (user_id, role_id)
    VALUES ($1, (SELECT id FROM roles WHERE name=$2))
  `, [adminId, ADMIN_ROLE]);

  adminToken = jwt.sign(
    { id: adminId, email: 'admin@test.com', role: ADMIN_ROLE },
    process.env.JWT_SECRET
  );

  // =========================
  // CREATE NORMAL USER
  // =========================
  const userRes = await pool.query(`
    INSERT INTO users (name, email, password_hash, status)
    VALUES ('User', 'user@test.com', $1, 'ACTIVE')
    RETURNING id
  `, [password]);

  userId = Number(userRes.rows[0].id);

  await pool.query(`
    INSERT INTO user_roles (user_id, role_id)
    VALUES ($1, (SELECT id FROM roles WHERE name=$2))
  `, [userId, DONOR_ROLE]);

  userToken = jwt.sign(
    { id: userId, email: 'user@test.com', role: DONOR_ROLE },
    process.env.JWT_SECRET
  );
});


// =========================
// GET ALL USERS (ADMIN ONLY)
// =========================
describe('GET /users', () => {
  it('should allow admin to get all users', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should block non-admin user', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('should reject unauthenticated request', async () => {
    const res = await request(app)
      .get('/api/users');

    expect(res.statusCode).toBe(401);
  });

  it('should reject invalid token', async () => {
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', 'Bearer invalid.token');

    expect(res.statusCode).toBe(401);
  });
});


// =========================
// GET USER BY ID (OWNERSHIP + ADMIN)
// =========================
describe('GET /users/:id', () => {
  it('should allow user to access own profile', async () => {
    const res = await request(app)
      .get(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(Number(res.body.id)).toBe(userId);
  });

  it('should allow admin to access any user', async () => {
    const res = await request(app)
      .get(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('should block user accessing another user', async () => {
    const res = await request(app)
      .get(`/api/users/${adminId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });
});


// =========================
// UPDATE USER (OWNERSHIP ONLY)
// =========================
describe('PATCH /users/:id', () => {
  it('should allow user to update own profile', async () => {
    const res = await request(app)
      .patch(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Updated Name' });

    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Updated Name');
  });

  it('should block user updating another user', async () => {
    const res = await request(app)
      .patch(`/api/users/${adminId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Hack Attempt' });

    expect(res.statusCode).toBe(403);
  });
});


// =========================
// DELETE USER (SOFT DELETE - ADMIN ONLY)
// =========================
describe('DELETE /users/:id', () => {
  it('should allow admin to soft delete user', async () => {
    const res = await request(app)
      .delete(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);

    // verify soft delete in DB
    const db = await pool.query(
      'SELECT deleted_at FROM users WHERE id=$1',
      [userId]
    );

    expect(db.rows[0].deleted_at).not.toBeNull();
  });

  it('should block normal user from deleting', async () => {
    const res = await request(app)
      .delete(`/api/users/${adminId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });
});


// =========================
// STATUS CHANGE (ADMIN ONLY)
// =========================
describe('PATCH /users/:id/status', () => {
  it('should allow admin to change status', async () => {
    const res = await request(app)
      .patch(`/api/users/${adminId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SUSPENDED' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('SUSPENDED');
  });

  it('should reject invalid status', async () => {
    const res = await request(app)
      .patch(`/api/users/${adminId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'INVALID' });

    expect(res.statusCode).toBe(400);
  });

  it('should block non-admin from changing status', async () => {
    const res = await request(app)
      .patch(`/api/users/${userId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'SUSPENDED' });

    expect(res.statusCode).toBe(403);
  });

  it('should allow setting DELETED status', async () => {
    const res = await request(app)
      .patch(`/api/users/${adminId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'DELETED' });

    expect(res.statusCode).toBe(200);
  });
});


// =========================
// CLEANUP
// =========================
afterAll(async () => {
  await pool.query(`DELETE FROM user_roles`);
  await pool.query(`DELETE FROM users`);
});
 