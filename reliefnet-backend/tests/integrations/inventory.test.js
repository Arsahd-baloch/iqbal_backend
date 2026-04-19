const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');

// ================= HELPERS =================

const createUser = async (user) => {
  const registerRes = await request(app)
    .post('/api/auth/register')
    .send(user);

  if (registerRes.statusCode !== 201) {
    throw new Error(`Registration failed: ${registerRes.body.error}`);
  }

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: user.password });

  return login.body.token;
};

const createNgo = async (token) => {
  const res = await request(app)
    .post('/api/ngos')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Helping Hands',
      registration_number: `REG${Date.now()}`,
      address: 'Somewhere',
      contact_info: { phone: '123456789' }
    });

  return res.body;
};

// ================= TEST SUITE =================

describe('INVENTORY MODULE - FULL FLOW', () => {
  let ngoToken;
  let ngo;

  beforeEach(async () => {
    ngoToken = await createUser({
      name: 'NGO',
      email: `ngo${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'ngo_admin'
    });

    ngo = await createNgo(ngoToken);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM inventory');
    await pool.query('DELETE FROM ngos');
  });

  // ================= CREATE =================

  it('should create inventory item', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Rice',
        quantity: 100,
        unit: 'kg',
        low_stock_alert: 10
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.item_name).toBe('Rice');
    expect(Number(res.body.data.quantity)).toBe(100);
  });

  it('should reject invalid item', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: '',
        quantity: -5
      });

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  // ================= GET =================

  it('should list inventory items', async () => {
    await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Flour',
        quantity: 50
      });

    const res = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should get item by id', async () => {
    const create = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Sugar',
        quantity: 20
      });

    const id = create.body.data.id;

    const res = await request(app)
      .get(`/api/inventory/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  it('should return 404 for invalid id', async () => {
    const res = await request(app)
      .get('/api/inventory/999999')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(404);
  });

  // ================= UPDATE =================

  it('should update inventory item', async () => {
    const create = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Oil',
        quantity: 30
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/inventory/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Cooking Oil',
        quantity: 40
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.item_name).toBe('Cooking Oil');
    expect(Number(res.body.data.quantity)).toBe(40);
  });

  // ================= DELETE =================

  it('should soft delete item', async () => {
    const create = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Milk',
        quantity: 15
      });

    const id = create.body.data.id;

    const res = await request(app)
      .delete(`/api/inventory/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('should not return deleted item', async () => {
    const create = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Tea',
        quantity: 25
      });

    const id = create.body.data.id;

    await request(app)
      .delete(`/api/inventory/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    const res = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`);

    const found = res.body.data.find(i => i.id === id);

    expect(found).toBeUndefined();
  });

  // ================= STOCK LOGIC =================

  it('should not allow negative stock update', async () => {
    const create = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        item_name: 'Beans',
        quantity: 10
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/inventory/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        quantity: -20
      });

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });
});