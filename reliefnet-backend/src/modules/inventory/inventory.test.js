const request = require('supertest');
const app = require('../../index');
const pool = require('../../config/db');

describe('Inventory Module', () => {
  let ngoId;
  let itemId;

  beforeAll(async () => {
    await pool.query("DELETE FROM inventory WHERE item_name LIKE 'Test Item %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM inventory WHERE item_name LIKE 'Test Item %'");
    await pool.query("DELETE FROM ngos WHERE name LIKE 'Test NGO %'");
    await pool.query("DELETE FROM users WHERE email LIKE 'test_%'");
    await pool.end();
  });

  it('should create an inventory item', async () => {
    const userRes = await request(app).post('/users/register').send({
      name: 'Inventory Owner',
      email: 'test_inventory_owner@reliefnet.com',
      password: 'Password123!'
    });

    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Test NGO Inventory',
      registration_number: 'NGO-11223',
      address: '101 Supply Rd',
      contact_info: { email: 'stock@ngo.org', phone: '+13333333333' },
      created_by: userRes.body.id
    });
    ngoId = ngoRes.body.id;

    const res = await request(app).post('/inventory/create').send({
      ngo_id: ngoId,
      item_name: 'Test Item Blanket',
      quantity: 100,
      unit: 'pcs',
      low_stock_alert: 10
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.item_name).toBe('Test Item Blanket');
    itemId = res.body.id;
  });

  it('should list inventory items', async () => {
    const res = await request(app).get('/inventory');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should fetch inventory item by id', async () => {
    const res = await request(app).get(`/inventory/${itemId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(itemId);
  });
});

it('should add an item to inventory', async () => {

  const userRes = await request(app).post('/users/register').send({
    name: 'Inventory User',
    email: 'inventory@example.com',
    password: 'Password123!'
  });

  const userId = userRes.body.id;

  const ngoRes = await request(app).post('/ngos/create').send({
    name: 'Relief NGO',
    registration_number: 'REL-001',
    address: 'City',
    contact_info: { email: 'ngo@test.com' },
    created_by: userId
  });

  const ngoId = ngoRes.body.id;

  const res = await request(app).post('/inventory/add').send({
    ngo_id: ngoId,
    item_name: 'Rice Bags',
    quantity: 100,
    unit: 'bags'
  });

  expect(res.statusCode).toBe(201);
  expect(res.body.quantity).toBe(100);
});

it('should create a beneficiary', async () => {

  const res = await request(app).post('/beneficiaries/create').send({
    name: 'Ramesh Kumar',
    age: 35,
    gender: 'MALE',
    address: 'Village Area, City',
    phone: '+919876543210'
  });

  expect(res.statusCode).toBe(201);
  expect(res.body.name).toBe('Ramesh Kumar');
  expect(res.body.verification_status).toBe('PENDING');
});

it('should create a distribution request', async () => {

  // create beneficiary
  const beneficiaryRes = await request(app).post('/beneficiaries/create').send({
    name: 'Rahul',
    age: 28,
    gender: 'MALE',
    address: 'Slum Area'
  });

  const beneficiaryId = beneficiaryRes.body.id;

  // create user
  const userRes = await request(app).post('/users/register').send({
    name: 'Distributor',
    email: 'dist@example.com',
    password: 'Password123!'
  });

  const userId = userRes.body.id;

  // create NGO
  const ngoRes = await request(app).post('/ngos/create').send({
    name: 'Help NGO',
    registration_number: 'HELP-001',
    address: 'City',
    contact_info: { email: 'ngo@test.com' },
    created_by: userId
  });

  const ngoId = ngoRes.body.id;

  // add inventory
  const invRes = await request(app).post('/inventory/add').send({
    ngo_id: ngoId,
    item_name: 'Blankets',
    quantity: 50,
    unit: 'pcs'
  });

  const itemId = invRes.body.id;

  // create distribution request
  const res = await request(app).post('/distribution/create').send({
    beneficiary_id: beneficiaryId,
    item_id: itemId,
    quantity: 5
  });

  expect(res.statusCode).toBe(201);
  expect(res.body.quantity).toBe(5);
  expect(res.body.status).toBe('PENDING');
});

it('should verify a delivery with proof', async () => {

  // create beneficiary
  const beneficiaryRes = await request(app).post('/beneficiaries/create').send({
    name: 'Sita',
    age: 30,
    gender: 'FEMALE',
    address: 'Village Area'
  });

  const beneficiaryId = beneficiaryRes.body.id;

  // create user
  const userRes = await request(app).post('/users/register').send({
    name: 'Verifier',
    email: 'verify@example.com',
    password: 'Password123!'
  });

  const userId = userRes.body.id;

  // create NGO
  const ngoRes = await request(app).post('/ngos/create').send({
    name: 'Support NGO',
    registration_number: 'SUP-001',
    address: 'City',
    contact_info: { email: 'ngo@test.com' },
    created_by: userId
  });

  const ngoId = ngoRes.body.id;

  // add inventory
  const invRes = await request(app).post('/inventory/add').send({
    ngo_id: ngoId,
    item_name: 'Food Packets',
    quantity: 40,
    unit: 'packs'
  });

  const itemId = invRes.body.id;

  // create distribution request
  const distRes = await request(app).post('/distribution/create').send({
    beneficiary_id: beneficiaryId,
    item_id: itemId,
    quantity: 5
  });

  const distributionId = distRes.body.id;

  // verify delivery
  const res = await request(app).post('/delivery/verify').send({
    distribution_id: distributionId,
    delivery_proof: 'https://image-link.com/proof.jpg',
    verified_by_id: userId
  });

  expect(res.statusCode).toBe(201);
  expect(res.body.distribution_id).toBe(distributionId);
});