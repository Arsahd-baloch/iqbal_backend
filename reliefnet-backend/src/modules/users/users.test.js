// const request = require('supertest');
// const app = require('../../index'); // you will export app from index.js



// describe('Users API', () => {
//   it('should return 200 on root', async () => {
//     const res = await request(app).get('/');
//     expect(res.statusCode).toEqual(200);
//   });
// });

// describe('Users Module', () => {
//   it('should register a new user', async () => {
//     const res = await request(app)
//       .post('/users/register')
//       .send({
//         name: 'John Doe',
//         email: 'john@example.com',
//         password: 'Password123!'
//       });
//     expect(res.statusCode).toBe(201);
//     expect(res.body).toHaveProperty('id');
//     expect(res.body.email).toBe('john@example.com');
//   });
// });

// describe('Users Module - Login', () => {
//   it('should login a registered user and return a JWT token', async () => {
//     // First, create a user directly in DB for the test
//     await request(app)
//       .post('/users/register')
//       .send({
//         name: 'Jane Doe',
//         email: 'jane@example.com',
//         password: 'Password123!'
//       });

//     // Try logging in
//     const res = await request(app)
//       .post('/users/login')
//       .send({
//         email: 'jane@example.com',
//         password: 'Password123!'
//       });

//     expect(res.statusCode).toBe(200);
//     expect(res.body).toHaveProperty('token'); // JWT token
//   });
// });


const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Users Module - Complete Test Suite', () => {
  let createdUserId;

  beforeAll(async () => {
    // Ensure clean state
    await pool.query('DELETE FROM users WHERE email LIKE \'test_%\'');
  });

  afterAll(async () => {
    // Cleanup
    await pool.query('DELETE FROM users WHERE email LIKE \'test_%\'');
  });

  // ==================== CREATE TESTS ====================
  describe('POST /users/register', () => {
    it('should create a new user with valid data', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Test User',
          email: 'test_user@reliefnet.com',
          password: 'SecurePass123!',
          phone: '+1234567890'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.email).toBe('test_user@reliefnet.com');
      expect(res.body).not.toHaveProperty('password');
      createdUserId = res.body.id;
    });

    it('should reject duplicate email', async () => {
      await request(app)
        .post('/users/register')
        .send({
          name: 'Test User 1',
          email: 'test_duplicate@reliefnet.com',
          password: 'SecurePass123!'
        });

      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Test User 2',
          email: 'test_duplicate@reliefnet.com',
          password: 'SecurePass123!'
        });

      expect(res.statusCode).toBe(409);
      expect(res.body).toHaveProperty('error');
    });

    it('should reject invalid email format', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Test User',
          email: 'invalid-email',
          password: 'SecurePass123!'
        });

      expect(res.statusCode).toBe(400);
    });

    it('should reject weak password', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Test User',
          email: 'test_weak_pass@reliefnet.com',
          password: '123'
        });

      expect(res.statusCode).toBe(400);
    });

    it('should hash password before storing', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Test User Hash',
          email: 'test_hash@reliefnet.com',
          password: 'SecurePass123!'
        });

      const dbRes = await pool.query(
        'SELECT password_hash FROM users WHERE id = $1',
        [res.body.id]
      );

      expect(dbRes.rows[0].password_hash).not.toBe('SecurePass123!');
      expect(dbRes.rows[0].password_hash).toMatch(/^\$2[aby]\$/);
    });
  });

  // ==================== READ TESTS ====================
  describe('GET /users/:id', () => {
    it('should fetch user by ID', async () => {
      if (!createdUserId) {
        const createRes = await request(app)
          .post('/users/register')
          .send({
            name: 'Test User Fetch',
            email: 'test_fetch@reliefnet.com',
            password: 'SecurePass123!'
          });
        createdUserId = createRes.body.id;
      }

      const res = await request(app).get(`/users/${createdUserId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(createdUserId);
      expect(res.body).not.toHaveProperty('password');
    });

    it('should return 404 for non-existent user', async () => {
      const res = await request(app).get('/users/999999');
      expect(res.statusCode).toBe(404);
    });
  });

  describe('GET /users', () => {
    it('should fetch all users with pagination', async () => {
      const res = await request(app).get('/users?limit=10&offset=0');

      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).not.toHaveProperty('password');
    });

    it('should respect pagination limits', async () => {
      const res = await request(app).get('/users?limit=5&offset=0');

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBeLessThanOrEqual(5);
    });
  });

  // ==================== UPDATE TESTS ====================
  describe('PUT /users/:id', () => {
    it('should update user profile', async () => {
      const res = await request(app)
        .put(`/users/${createdUserId}`)
        .send({
          name: 'Updated User Name',
          phone: '+9876543210'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Updated User Name');
      expect(res.body.phone).toBe('+9876543210');
    });

    it('should not allow email update to existing email', async () => {
      // Create another user first
      const user2Res = await request(app)
        .post('/users/register')
        .send({
          name: 'Test User 2',
          email: 'test_user2@reliefnet.com',
          password: 'SecurePass123!'
        });

      const res = await request(app)
        .put(`/users/${createdUserId}`)
        .send({
          email: 'test_user2@reliefnet.com'
        });

      expect(res.statusCode).toBe(409);
    });

    it('should update last_login_at on profile access', async () => {
      const res = await request(app).get(`/users/${createdUserId}`);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('last_login_at');
    });
  });

  // ==================== DELETE TESTS ====================
  describe('DELETE /users/:id', () => {
    it('should soft delete user (set deleted_at)', async () => {
      const userRes = await request(app)
        .post('/users/register')
        .send({
          name: 'User to Delete',
          email: 'test_delete@reliefnet.com',
          password: 'SecurePass123!'
        });

      const userId = userRes.body.id;

      const res = await request(app).delete(`/users/${userId}`);

      expect(res.statusCode).toBe(200);

      // Verify soft delete
      const dbRes = await pool.query(
        'SELECT deleted_at FROM users WHERE id = $1',
        [userId]
      );

      expect(dbRes.rows[0].deleted_at).not.toBeNull();
    });

    it('should not show deleted users in active list', async () => {
      const userRes = await request(app)
        .post('/users/register')
        .send({
          name: 'User to Hide',
          email: 'test_hide@reliefnet.com',
          password: 'SecurePass123!'
        });

      const userId = userRes.body.id;
      await request(app).delete(`/users/${userId}`);

      const res = await request(app).get(`/users/${userId}`);
      expect(res.statusCode).toBe(404);
    });
  });

  // ==================== STATUS TESTS ====================
  describe('User Status Management', () => {
    it('should support active status', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Active User',
          email: 'test_active@reliefnet.com',
          password: 'SecurePass123!'
        });

      expect(res.body.status).toBe('active');
    });

    it('should support pending status for new users', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'Pending User',
          email: 'test_pending@reliefnet.com',
          password: 'SecurePass123!'
        });

      expect(['active', 'pending']).toContain(res.body.status);
    });
  });

  // ==================== DATABASE INTEGRITY TESTS ====================
  describe('Database Integrity', () => {
    it('should enforce unique email constraint', async () => {
      const email = 'test_unique@reliefnet.com';
      
      await request(app)
        .post('/users/register')
        .send({
          name: 'User 1',
          email: email,
          password: 'SecurePass123!'
        });

      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'User 2',
          email: email,
          password: 'SecurePass123!'
        });

      expect(res.statusCode).toBe(409);
    });

    it('should enforce unique phone constraint', async () => {
      const phone = '+9999999999';

      const res1 = await request(app)
        .post('/users/register')
        .send({
          name: 'User Phone 1',
          email: 'test_phone1@reliefnet.com',
          password: 'SecurePass123!',
          phone: phone
        });

      const res2 = await request(app)
        .post('/users/register')
        .send({
          name: 'User Phone 2',
          email: 'test_phone2@reliefnet.com',
          password: 'SecurePass123!',
          phone: phone
        });

      expect(res2.statusCode).toBe(409);
    });

    it('should have timestamps on user records', async () => {
      const res = await request(app)
        .post('/users/register')
        .send({
          name: 'User Timestamps',
          email: 'test_timestamps@reliefnet.com',
          password: 'SecurePass123!'
        });

      expect(res.body).toHaveProperty('created_at');
      expect(res.body).toHaveProperty('updated_at');
    });
  });
});
afterAll(async () => {
  await pool.end(); // close DB connection
});