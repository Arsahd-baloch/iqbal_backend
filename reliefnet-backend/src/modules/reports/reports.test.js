const request = require('supertest');
const app = require('../../index');

describe('Reports Module', () => {

  it('should generate donation report', async () => {

    const res = await request(app).get('/reports/donations');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('total_donations');
    expect(res.body).toHaveProperty('successful_donations');
  });

});