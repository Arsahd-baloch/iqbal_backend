const request = require('supertest');
const app = require('../../index');

describe('Tasks & Volunteers Module', () => {

  it('should create a task for a campaign', async () => {

    // create user
    const userRes = await request(app).post('/users/register').send({
      name: 'Task Creator',
      email: 'task@example.com',
      password: 'Password123!'
    });

    const userId = userRes.body.id;

    // create NGO
    const ngoRes = await request(app).post('/ngos/create').send({
      name: 'Task NGO',
      registration_number: 'TASK-001',
      address: 'City',
      contact_info: { email: 'ngo@test.com' },
      created_by: userId
    });

    const ngoId = ngoRes.body.id;

    // create campaign
    const campaignRes = await request(app).post('/campaigns/create').send({
      title: 'Volunteer Campaign',
      description: 'Help in distribution',
      ngo_id: ngoId,
      created_by: userId,
      donation_type: 'items',
      start_date: '2026-04-01T00:00:00Z',
      end_date: '2026-05-01T00:00:00Z',
      status: 'ACTIVE'
    });

    const campaignId = campaignRes.body.id;

    // create task
    const res = await request(app).post('/tasks/create').send({
      campaign_id: campaignId,
      description: 'Distribute food in slum area',
      created_by: userId
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.description).toBe('Distribute food in slum area');
  });

});

it('should register a user as a volunteer and assign to a task', async () => {

  // create user
  const userRes = await request(app).post('/users/register').send({
    name: 'Volunteer User',
    email: 'volunteer@example.com',
    password: 'Password123!'
  });

  const userId = userRes.body.id;

  // create NGO
  const ngoRes = await request(app).post('/ngos/create').send({
    name: 'Volunteer NGO',
    registration_number: 'VOL-001',
    address: 'City',
    contact_info: { email: 'ngo@test.com' },
    created_by: userId
  });

  const ngoId = ngoRes.body.id;

  // create campaign
  const campaignRes = await request(app).post('/campaigns/create').send({
    title: 'Volunteer Campaign',
    description: 'Help people',
    ngo_id: ngoId,
    created_by: userId,
    donation_type: 'items',
    start_date: '2026-04-01T00:00:00Z',
    end_date: '2026-05-01T00:00:00Z',
    status: 'ACTIVE'
  });

  const campaignId = campaignRes.body.id;

  // create task
  const taskRes = await request(app).post('/tasks/create').send({
    campaign_id: campaignId,
    description: 'Distribute food',
    created_by: userId
  });

  const taskId = taskRes.body.id;

  // register volunteer
  const volunteerRes = await request(app).post('/volunteers/register').send({
    user_id: userId,
    skills: 'Food distribution',
    availability: 'Weekends'
  });

  expect(volunteerRes.statusCode).toBe(201);

  // assign volunteer to task
  const assignRes = await request(app).post('/volunteers/assign').send({
    user_id: userId,
    task_id: taskId
  });

  expect(assignRes.statusCode).toBe(200);
});