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
    // Création d'un utilisateur admin pour les tests
    const admin = await prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: 'password123', // 
        firstName: 'Admin',
        lastName: 'Test',
        role: 'admin',
      },
    });
    adminId = admin.id;

    // Création d'un utilisateur étudiant pour GET /users/:id
    const testUser = await prisma.user.create({
      data: {
        email: 'testuser@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        role: 'etudiant',
      },
    });
    testUserId = testUser.id;

    // Générer un JWT valide pour l'admin
    adminToken = 'Bearer ' + jwt.sign(
      { id: adminId, role: 'admin' },
      process.env.JWT_SECRET || 'secret', 
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    // Nettoyage de la base
    await prisma.user.deleteMany({
      where: { email: { in: ['admin@example.com', 'testuser@example.com'] } },
    });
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
