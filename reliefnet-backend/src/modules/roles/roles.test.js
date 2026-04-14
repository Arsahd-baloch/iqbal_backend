const request = require('supertest');
const app = require('../../index');


describe('Roles & Permissions Module', () => {
  it('should assign a role to a user', async () => {
    // Create user
    const userRes = await request(app).post('/users/register').send({
      name: 'Role Test User',
      email: 'roleuser@example.com',
      password: 'Password123!'
    });

    expect(userRes.statusCode).toBe(201); // sanity check
    const userId = userRes.body.id;

    // Create role
    const roleRes = await request(app).post('/roles/create').send({
      name: 'NGO_MANAGER',
      description: 'Manages NGO campaigns'
    });

    expect(roleRes.statusCode).toBe(201); // sanity check
    const roleId = roleRes.body.id;

    // Assign role
    const assignRes = await request(app).post('/roles/assign').send({
      user_id: userId,
      role_id: roleId
    });

    expect(assignRes.statusCode).toBe(201);
    expect(assignRes.body).toHaveProperty('user_id', userId);
    expect(assignRes.body).toHaveProperty('role_id', roleId);
  });
});