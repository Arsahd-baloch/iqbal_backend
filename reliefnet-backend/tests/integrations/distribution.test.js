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

const createCampaign = async (token, ngo_id) => {
  const res = await request(app)
    .post('/api/campaigns/create')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Relief Campaign',
      description: 'Help people',
      donation_type: 'ITEMS',
      goal_quantity: 100,
      status: 'ACTIVE',
      ngo_id
    });

  return res.body;
};

const createBeneficiary = async (token) => {
  const res = await request(app)
    .post('/api/beneficiaries')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Ahmed',
      address: 'Lahore'
    });

  return res.body.data;
};

// ================= TEST SUITE =================

describe('DISTRIBUTION MODULE - FULL FLOW', () => {
  let adminToken, ngoToken;
  let campaign, beneficiary;

  beforeEach(async () => {
    adminToken = await createUser({
      name: 'Admin',
      email: `admin${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'admin'
    });

    ngoToken = await createUser({
      name: 'NGO',
      email: `ngo${Date.now()}@test.com`,
      password: 'Password123!',
      role: 'ngo_admin'
    });

    const ngo = await createNgo(ngoToken);
    campaign = await createCampaign(ngoToken, ngo.id);
    beneficiary = await createBeneficiary(ngoToken);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM distribution_requests');
    await pool.query('DELETE FROM beneficiaries');
    await pool.query('DELETE FROM campaigns');
    await pool.query('DELETE FROM ngos');
  });

  // ================= CREATE =================

  it('should create distribution request', async () => {
    const res = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 10
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.status).toBe('PENDING');
  });

  it('should reject invalid request', async () => {
    const res = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        quantity: 5
      });

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  // ================= GET =================

  it('should list distribution requests', async () => {
    await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 5
      });

    const res = await request(app)
      .get('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should get request by id', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 8
      });

    const id = create.body.data.id;

    const res = await request(app)
      .get(`/api/distribution/${id}`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(id);
  });

  // ================= APPROVE =================

  it('admin should approve request', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 10
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/distribution/${id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('APPROVED');
  });

  it('should not approve twice', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 10
      });

    const id = create.body.data.id;

    await request(app)
      .patch(`/api/distribution/${id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);

    const second = await request(app)
      .patch(`/api/distribution/${id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(second.statusCode).toBeGreaterThanOrEqual(400);
  });

  // ================= REJECT =================

  it('should reject request', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 3
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/distribution/${id}/reject`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('REJECTED');
  });

  // ================= DELIVERY =================

  it('should deliver approved request', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 6
      });

    const id = create.body.data.id;

    await request(app)
      .patch(`/api/distribution/${id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app)
      .patch(`/api/distribution/${id}/deliver`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('DELIVERED');
  });

  it('should not deliver without approval', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 6
      });

    const id = create.body.data.id;

    const res = await request(app)
      .patch(`/api/distribution/${id}/deliver`)
      .set('Authorization', `Bearer ${ngoToken}`);

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });

  // ================= DELETE =================

  it('should soft delete request', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 4
      });

    const id = create.body.data.id;

    const res = await request(app)
      .delete(`/api/distribution/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('should not return deleted request', async () => {
    const create = await request(app)
      .post('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({
        campaign_id: campaign.id,
        beneficiary_id: beneficiary.id,
        quantity: 4
      });

    const id = create.body.data.id;

    await request(app)
      .delete(`/api/distribution/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app)
      .get('/api/distribution')
      .set('Authorization', `Bearer ${ngoToken}`);

    const found = res.body.data.find(r => r.id === id);

    expect(found).toBeUndefined();
  });
});