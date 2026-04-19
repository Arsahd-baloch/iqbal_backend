// const request = require('supertest');
// const app = require('../helpers/testApp');
// const pool = require('../../src/config/db');

// // ================= HELPERS =================
// const createUser = async (user) => {
//   const registerRes = await request(app).post('/api/auth/register').send(user);

//   if (registerRes.statusCode !== 201) {
//     throw new Error(`Registration failed: ${registerRes.body.error}`);
//   }

//   const login = await request(app)
//     .post('/api/auth/login')
//     .send({ email: user.email, password: user.password });

//   if (login.statusCode !== 200) {
//     throw new Error(`Login failed: ${login.body.error}`);
//   }

//   return login.body.token;
// };

// const createNgo = async (token) => {
//   const res = await request(app)
//     .post('/api/ngos')
//     .set('Authorization', `Bearer ${token}`)
//     .send({
//       name: 'Helping Hands',
//       registration_number: `NGO-${Math.random().toString(36).substr(2, 9)}`,
//       address: 'Somewhere',
//       contact_info: { phone: '123456789' }
//     });

//   if (res.statusCode !== 201) {
//     throw new Error(`NGO creation failed: ${res.body.error}`);
//   }

//   return res.body;
// };

// const createCampaign = async (token, ngo_id, overrides = {}) => {
//   const res = await request(app)
//     .post('/api/campaigns')
//     .set('Authorization', `Bearer ${token}`)
//     .send({
//       title: 'Flood Relief',
//       description: 'Help flood victims',
//       ngo_id,
//       donation_type: 'MONEY',
//       goal_amount: 100000,
//       start_date: new Date(),
//       end_date: new Date(Date.now() + 86400000),
//       media_links: [],
//       ...overrides
//     });

//   if (res.statusCode !== 200 && res.statusCode !== 201) {
//     throw new Error(`Campaign creation failed: ${res.body.error}`);
//   }

//   return res.body;
// };

// // ================= TEST SUITE =================
// describe('CAMPAIGNS MODULE - ISOLATED TESTS', () => {
//   const adminUser = {
//     name: 'Admin',
//     email: 'admin@campaign.com',
//     password: 'Password123!',
//     role: 'admin'
//   };

//   const donorUser = {
//     name: 'Donor',
//     email: 'donor@campaign.com',
//     password: 'Password123!',
//     role: 'donor'
//   };

//   const ngoUser = {
//     name: 'NGO Owner',
//     email: 'ngo@campaign.com',
//     password: 'Password123!',
//     role: 'ngo'
//   };

//   let adminToken;
//   let donorToken;
//   let ngoToken;

//   let ngo;

//   // ================= SETUP =================
//   beforeEach(async () => {
//     adminToken = await createUser(adminUser);
//     donorToken = await createUser(donorUser);
//     ngoToken = await createUser(ngoUser);

//     ngo = await createNgo(ngoToken);
//   });

//   afterEach(async () => {
//     await pool.query('DELETE FROM campaigns');
//     await pool.query('DELETE FROM ngos');
//   });

//   // ================= CREATE =================
//   it('should allow NGO user to create campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     expect(campaign).toHaveProperty('id');
//     expect(campaign.title).toBe('Flood Relief');
//     expect(campaign.status).toBe('DRAFT');
//   });

//   it('should reject campaign creation without token', async () => {
//     const res = await request(app)
//       .post('/api/campaigns')
//       .send({
//         title: 'Test Campaign',
//         description: 'Test',
//         ngo_id: ngo.id
//       });

//     expect(res.statusCode).toBe(401);
//   });

//   // ================= LIST =================
//   it('should return active campaigns list', async () => {
//     await createCampaign(ngoToken, ngo.id);

//     const res = await request(app).get('/api/campaigns');

//     expect(res.statusCode).toBe(200);
//     expect(Array.isArray(res.body.data || res.body)).toBe(true);
//   });

//   it('should support filters (ngo_id)', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .get(`/api/campaigns?ngo_id=${ngo.id}`);

//     const found = (res.body.data || res.body).find(c => c.id === campaign.id);

//     expect(found).toBeDefined();
//   });

//   // ================= GET BY ID =================
//   it('should get campaign by id', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .get(`/api/campaigns/${campaign.id}`);

//     expect(res.statusCode).toBe(200);
//     expect(res.body.id).toBe(campaign.id);
//   });

//   it('should return 404 for invalid campaign', async () => {
//     const res = await request(app).get('/api/campaigns/999999');

//     expect(res.statusCode).toBe(404);
//   });

//   // ================= UPDATE =================
//   it('should allow creator to update campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .patch(`/api/campaigns/${campaign.id}`)
//       .set('Authorization', `Bearer ${ngoToken}`)
//       .send({ title: 'Updated Campaign' });

//     expect(res.statusCode).toBe(200);
//     expect(res.body.title).toBe('Updated Campaign');
//   });

//   it('should prevent other users from updating campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .patch(`/api/campaigns/${campaign.id}`)
//       .set('Authorization', `Bearer ${donorToken}`)
//       .send({ title: 'Hack Attempt' });

//     expect(res.statusCode).toBe(403);
//   });

//   // ================= ACTIVATE =================
//   it('admin should activate campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .patch(`/api/campaigns/${campaign.id}/activate`)
//       .set('Authorization', `Bearer ${adminToken}`);

//     expect(res.statusCode).toBe(200);
//     expect(res.body.status).toBe('ACTIVE');
//   });

//   it('non-admin should not activate campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .patch(`/api/campaigns/${campaign.id}/activate`)
//       .set('Authorization', `Bearer ${donorToken}`);

//     expect(res.statusCode).toBe(403);
//   });

//   // ================= CLOSE =================
//   it('should close campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .patch(`/api/campaigns/${campaign.id}/close`)
//       .set('Authorization', `Bearer ${adminToken}`);

//     expect(res.statusCode).toBe(200);
//     expect(res.body.status).toBe('CLOSED');
//   });

//   // ================= DELETE =================
//   it('should delete campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .delete(`/api/campaigns/${campaign.id}`)
//       .set('Authorization', `Bearer ${adminToken}`);

//     expect(res.statusCode).toBe(200);
//   });

//   it('should not return deleted campaign', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     await request(app)
//       .delete(`/api/campaigns/${campaign.id}`)
//       .set('Authorization', `Bearer ${adminToken}`);

//     const res = await request(app).get('/api/campaigns');

//     const found = (res.body.data || res.body).find(c => c.id === campaign.id);

//     expect(found).toBeUndefined();
//   });

//   // ================= SUMMARY =================
//   it('should return campaign summary', async () => {
//     const campaign = await createCampaign(ngoToken, ngo.id);

//     const res = await request(app)
//       .get(`/api/campaigns/${campaign.id}/summary`);

//     expect(res.statusCode).toBe(200);
//     expect(res.body).toHaveProperty('progress_percent');
//   });
// });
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

  if (login.statusCode !== 200) {
    throw new Error(`Login failed: ${login.body.error}`);
  }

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

  if (res.statusCode !== 201) {
    throw new Error(`NGO creation failed: ${res.body.error}`);
  }

  return res.body;
};

const createCampaign = async (token, overrides = {}) => {
  const res = await request(app)
    .post('/api/campaigns/create')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Save Children',
      description: 'Help children in need',
      donation_type: 'MONEY',
      goal_amount: 1000,
      status: 'DRAFT',
      ...overrides
    });

  if (res.statusCode !== 201) {
    throw new Error(`Campaign creation failed: ${res.body.error}`);
  }

  return res.body;
};

// ================= TEST SUITE =================
describe('CAMPAIGNS MODULE - CLEAN & ISOLATED TESTS', () => {
  const adminUser = {
    name: 'Admin',
    email: 'admin@campaign.com',
    password: 'Password123!',
    role: 'admin'
  };

  const ngoUser = {
    name: 'NGO User',
    email: 'ngo@campaign.com',
    password: 'Password123!',
    role: 'ngo_admin'
  };

  const donorUser = {
    name: 'Donor',
    email: 'donor@campaign.com',
    password: 'Password123!',
    role: 'donor'
  };

  let adminToken;
  let ngoToken;
  let donorToken;

  // ================= SETUP =================
  beforeEach(async () => {
    adminToken = await createUser(adminUser);
    ngoToken = await createUser(ngoUser);
    donorToken = await createUser(donorUser);
  });

  afterEach(async () => {
    await pool.query('DELETE FROM campaigns');
  });

  // ================= CREATE =================
  it('should allow NGO user to create campaign', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id
    });

    expect(campaign).toHaveProperty('id');
    expect(campaign.title).toBe('Save Children');
    expect(campaign.status).toBe('DRAFT');
  });

  it('should reject campaign creation without auth', async () => {
    const res = await request(app)
      .post('/api/campaigns/create')
      .send({
        title: 'Test',
        description: 'Test',
        donation_type: 'MONEY'
      });

    expect(res.statusCode).toBe(401);
  });

  // ================= GET ACTIVE =================
  it('should return only ACTIVE campaigns for public', async () => {
    const ngo = await createNgo(ngoToken);

    await createCampaign(ngoToken, {
      ngo_id: ngo.id,
      status: 'DRAFT'
    });

    const activeCampaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id,
      status: 'ACTIVE'
    });

    const res = await request(app).get('/api/campaigns/active');

    expect(res.statusCode).toBe(200);
    expect(res.body.find(c => c.id === activeCampaign.id)).toBeDefined();
  });

  // ================= GET ALL (FILTERS + PAGINATION) =================
  it('should support pagination and filters', async () => {
    const ngo = await createNgo(ngoToken);

    await createCampaign(ngoToken, { ngo_id: ngo.id });
    await createCampaign(ngoToken, { ngo_id: ngo.id });

    const res = await request(app)
      .get('/api/campaigns')
      .query({ page: 1, limit: 10, status: 'DRAFT' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(res.body.meta).toHaveProperty('page');
  });

  // ================= GET BY ID =================
  it('should get campaign details by id', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id
    });

    const res = await request(app)
      .get(`/api/campaigns/${campaign.id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(campaign.id);
  });

  // ================= UPDATE =================
  it('should allow NGO owner to update campaign', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id
    });

    const res = await request(app)
      .patch(`/api/campaigns/${campaign.id}`)
      .set('Authorization', `Bearer ${ngoToken}`)
      .send({ title: 'Updated Campaign' });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Updated Campaign');
  });

  it('should prevent non-owner from updating campaign', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id
    });

    const res = await request(app)
      .patch(`/api/campaigns/${campaign.id}`)
      .set('Authorization', `Bearer ${donorToken}`)
      .send({ title: 'Hack' });

    expect(res.statusCode).toBe(403);
  });

  // ================= ACTIVATE =================
  it('should allow admin to activate campaign', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id,
      status: 'DRAFT'
    });

    const res = await request(app)
      .patch(`/api/campaigns/${campaign.id}/activate`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ACTIVE');
  });

  // ================= CLOSE =================
  it('should allow admin to close campaign', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id,
      status: 'ACTIVE'
    });

    const res = await request(app)
      .patch(`/api/campaigns/${campaign.id}/close`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('CLOSED');
  });

  // ================= DELETE =================
  it('should allow admin to delete campaign', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id
    });

    const res = await request(app)
      .delete(`/api/campaigns/${campaign.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('should not return deleted campaigns', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id
    });

    await request(app)
      .delete(`/api/campaigns/${campaign.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    const res = await request(app).get('/api/campaigns/active');

    expect(res.body.find(c => c.id === campaign.id)).toBeUndefined();
  });

  // ================= SUMMARY =================
  it('should return campaign summary analytics', async () => {
    const ngo = await createNgo(ngoToken);

    const campaign = await createCampaign(ngoToken, {
      ngo_id: ngo.id,
      status: 'ACTIVE'
    });

    const res = await request(app)
      .get(`/api/campaigns/${campaign.id}/summary`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('total_donations');
    expect(res.body).toHaveProperty('donor_count');
    expect(res.body).toHaveProperty('progress');
  });
});