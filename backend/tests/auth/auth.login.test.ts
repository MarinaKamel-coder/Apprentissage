import request from 'supertest';
import app from '../../src/server';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';

describe('Login API', () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();

    // create a known user
    await prisma.user.create({
      data: {
        firstName: 'Test',
        lastName: 'Login',
        email: 'login@test.com',
        password: await hashPassword('correct123'),
        role: false,
      },
    });
  });

  it('should log in with correct credentials (200)', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'login@test.com',
        password: 'correct123'
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('user');
    expect(res.body.user.email).toBe('login@test.com');
  });

  it('should reject invalid password (401)', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'login@test.com',
        password: 'wrongpass',
      });

    expect(res.status).toBe(401);
  });

  it('should reject non-existing email (404)', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'unknown@test.com',
        password: 'anything'
      });

    expect(res.status).toBe(404);
  });
});
