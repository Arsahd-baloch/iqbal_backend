const request = require('supertest');
const app = require('../helpers/testApp');
const pool = require('../../src/config/db');

// ================= HELPERS =================

const createUser = async (user) => {
  const register = await request(app).post('/api/auth/register').send(user);
  if (register.statusCode !== 201) throw new Error('Register failed');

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

const createCampaign = async (token, ngo_id) => {
  const res = await request(app)
    .post('/api/campaigns/create')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Donation Campaign',
      description: 'Help people',
      donation_type: 'MONEY',
      goal_amount: 1000,
      status: 'ACTIVE',
      ngo_id
    });

  return res.body;
};

// ================= TEST SUITE =================

describe('DONATIONS MODULE - FULL FLOW', () => {
  let donorToken, ngoToken, adminToken;
  let campaign;

  beforeEach(async () => {
    donorToken = await createUser({
      name: 'Donor',
      email: `donor${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'donor'
    });

    ngoToken = await createUser({
      name: 'NGO',
      email: `ngo${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'ngo_admin'
    });

    adminToken = await createUser({
      name: 'Admin',
      email: `admin${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'admin'
    });

    const ngo = await createNgo(ngoToken);
    campaign = await createCampaign(ngoToken, ngo.id);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM donation_transactions');
    await pool.query('DELETE FROM campaign_donations');
    await pool.query('DELETE FROM campaigns');
    await pool.query('DELETE FROM ngos');
  });

  // ================= CREATE =================

  it('should create donation', async () => {
    const res = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        donation_type: 'MONEY',
        amount: 100
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.amount).toBe('100.00');
    expect(res.body.data.status).toBe('PENDING');
  });

  it('should reject invalid donation', async () => {
    const res = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        donation_type: 'MONEY'
      });

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  // ================= GET =================

  it('should list donations', async () => {
    await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 50 });

    const res = await request(app)
      .get('/api/donations')
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should get donation by id', async () => {
    const create = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 70 });

    const id = create.body.data.id;

    const res = await request(app)
      .get(`/api/donations/${id}`)
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  // ================= VERIFY =================

  it('admin should verify donation', async () => {
    const create = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 200 });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/donations/${id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('COMPLETED');
  });

  // ================= CANCEL =================

  it('should cancel donation', async () => {
    const create = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 50 });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/donations/${id}/cancel`)
      .set('Authorization', `Bearer ${donorToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('CANCELLED');
  });

  // ================= TRANSACTION =================

  it('should create transaction', async () => {
    const donation = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 150 });

    const res = await request(app)
      .post(`/api/donations/${donation.body.data.id}/transactions`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        provider: 'stripe',
        provider_txn_id: `txn_${Date.now()}`,
        payment_method: 'card',
        amount: 150,
        currency: 'PKR'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.status).toBe('PENDING');
  });

  // ================= WEBHOOK =================

  it('should process successful webhook', async () => {
    const donation = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 300 });

    const txnId = `txn_${Date.now()}`;

    await request(app)
      .post(`/api/donations/${donation.body.data.id}/transactions`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        provider: 'stripe',
        provider_txn_id: txnId,
        payment_method: 'card',
        amount: 300,
        currency: 'PKR'
      });

    const webhook = await request(app)
      .post('/api/payments/webhook')
      .send({
        provider_txn_id: txnId,
        status: 'SUCCESS'
      });

    expect(webhook.statusCode).toBe(200);

    const updated = await request(app)
      .get(`/api/donations/${donation.body.data.id}`)
      .set('Authorization', `Bearer ${donorToken}`);

    expect(updated.body.data.status).toBe('COMPLETED');
  });

  // ================= IDEMPOTENCY =================

  it('should not double process webhook', async () => {
    const donation = await request(app)
      .post(`/api/campaigns/${campaign.id}/donations`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ donation_type: 'MONEY', amount: 100 });

    const txnId = `txn_${Date.now()}`;

    await request(app)
      .post(`/api/donations/${donation.body.data.id}/transactions`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({
        provider: 'stripe',
        provider_txn_id: txnId,
        payment_method: 'card',
        amount: 100
      });

    await request(app).post('/api/payments/webhook').send({
      provider_txn_id: txnId,
      status: 'SUCCESS'
    });

    const second = await request(app).post('/api/payments/webhook').send({
      provider_txn_id: txnId,
      status: 'SUCCESS'
    });

    expect(second.statusCode).toBe(200);
  });
});