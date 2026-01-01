import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import jwt from 'jsonwebtoken';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('User Routes', () => {
  let adminToken: string;
  let testUserId: string;
  let adminId: string;

  beforeAll(async () => {
    // Nettoyage pour éviter les conflits d'emails uniques
    await prisma.user.deleteMany({
      where: { email: { in: ['admin@example.com', 'testuser@example.com'] } }
    });

    // Création de l'admin
    const admin = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: 'password123',
        firstName: 'Admin',
        lastName: 'Test',
        role: 'admin',
      },
    });
    adminId = admin.id;

    // Création d'un étudiant test
    const testUser = await prisma.user.create({
      data: {
        email: 'testuser@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        role: 'enseignant', // ou 'etudiant' selon ton enum Prisma exact
      },
    });
    testUserId = testUser.id;

    // Génération d’un JWT valide
    adminToken = 'Bearer ' + jwt.sign(
      { id: adminId, email: admin.email, role: admin.role },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    // Nettoyage après tests
    await prisma.user.deleteMany({
      where: { email: { in: ['admin@example.com', 'testuser@example.com'] } }
    });
    await prisma.$disconnect();
  });

  it('GET /users should return 200 for admin', async () => {
    const res = await request(app)
      .get('/users')
      .set('Authorization', adminToken);

    expect(res.status).toBe(200);
    expect(res.body.users).toBeInstanceOf(Array);
    expect(res.body.users.length).toBeGreaterThan(0);
  });

  it('GET /users/:id should return user', async () => {
    const res = await request(app)
      .get(`/users/${testUserId}`)
      .set('Authorization', adminToken);

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(testUserId);
    expect(res.body.user.email).toBe('testuser@example.com');
  });
});
