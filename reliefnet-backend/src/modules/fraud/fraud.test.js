const request = require('supertest');
const app = require('../../index');

describe('Fraud Detection Module', () => {

  it('should detect suspicious logins', async () => {

    const res = await request(app).get('/fraud/check-logins');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('suspicious_users');
  });

});