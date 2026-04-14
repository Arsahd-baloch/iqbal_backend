const request = require('supertest');
const app = require('../../index');

describe('Campaign Donations Module', () => {

  it('should donate money to a campaign', async () => {

    // create user
    const userRes = await request(app).post('/users/register').send({
      name: 'Donor',
      email: 'donor@example.com',
      password: 'Password123!'
    });

    const userId = userRes.body.id;

    // create NGO
    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Food NGO',
      registration_number: 'FOOD-001',
      address: 'City',
      contact_info: { email: 'ngo@test.com' },
      created_by: userId
    });

    const ngoId = ngoRes.body.id;

    // create campaign
    const campaignRes = await request(app).post('/campaigns/create').send({
      title: 'Food Campaign',
      description: 'Help poor people',
      ngo_id: ngoId,
      created_by: userId,
      donation_type: 'money',
      start_date: '2026-04-01T00:00:00Z',
      end_date: '2026-05-01T00:00:00Z',
      status: 'ACTIVE'
    });

    const campaignId = campaignRes.body.id;

    // donate money
    const res = await request(app).post('/donations/donate').send({
      campaign_id: campaignId,
      donor_id: userId,
      donation_type: 'money',
      amount: 500
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.amount).toBe(500);
    expect(res.body.status).toBe('pending');
  });

});

it('should create a payment transaction for a donation', async () => {

  // create user
  const userRes = await request(app).post('/users/register').send({
    name: 'Transaction User',
    email: 'txn@example.com',
    password: 'Password123!'
  });

  const userId = userRes.body.id;

  // create NGO
  const ngoRes = await request(app).post('/ngos/create').send({
    name: 'Health NGO',
    registration_number: 'HL-001',
    address: 'City',
    contact_info: { email: 'ngo@test.com' },
    created_by: userId
  });

  const ngoId = ngoRes.body.id;

  // create campaign
  const campaignRes = await request(app).post('/campaigns/create').send({
    title: 'Medical Help',
    description: 'Support treatment',
    ngo_id: ngoId,
    created_by: userId,
    donation_type: 'money',
    start_date: '2026-04-01T00:00:00Z',
    end_date: '2026-05-01T00:00:00Z',
    status: 'ACTIVE'
  });

  const campaignId = campaignRes.body.id;

  // create donation
  const donationRes = await request(app).post('/donations/donate').send({
    campaign_id: campaignId,
    donor_id: userId,
    donation_type: 'money',
    amount: 1000
  });

  const donationId = donationRes.body.id;

  // create transaction
  const txnRes = await request(app).post('/donations/pay').send({
    donation_id: donationId,
    provider: 'mock_gateway',
    provider_txn_id: 'TXN12345',
    payment_method: 'UPI',
    amount: 1000,
    currency: 'INR'
  });

  expect(txnRes.statusCode).toBe(201);
  expect(txnRes.body.status).toBe('success');
});