import request from 'supertest';
import app from '../../src/server';
import prisma from '../../src/prisma/client';

describe('Signup API', () => {
  it('should create a new user (201)', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Test',
        lastName: 'User',
        email: 'signup@test.com',
        password: 'pass123',
        role: true, // teacher
      });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('signup@test.com');

    // Ensure password is hashed
    const dbUser = await prisma.user.findUnique({
      where: { email: 'signup@test.com' },
    });

    expect(dbUser?.password).not.toBe('pass123');
  });

  it('should not allow duplicate email (400)', async () => {
    await prisma.user.create({
      data: {
        firstName: 'A',
        lastName: 'B',
        email: 'dupe@test.com',
        password: 'hashed',
        role: false,
      },
    });

    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Test',
        lastName: 'Dup',
        email: 'dupe@test.com',
        password: 'pass123',
        role: false,
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Email already used');
  });

  it('should fail if missing fields (400)', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        email: 'missing@test.com'
      });

    expect(res.status).toBe(400);
  });
});
