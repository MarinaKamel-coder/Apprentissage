/**
 * Tests JWT Authentication
 * - Vérifie que le token est généré après login
 * - Vérifie que les routes protégées nécessitent un token
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { authMiddleware } from '../../src/middlewares/auth.middleware'; // Middleware JWT
import { Router } from 'express';

// Données utilisateur pour les tests
const testUser = {
  firstName: 'JWT',
  lastName: 'Tester',
  email: 'jwttest@example.com',
  password: 'Password123!',
  role: 'etudiant', // rôle string
};

let token: string;

// Nettoyage avant et après tests
beforeAll(async () => {
  await prisma.user.deleteMany({});
});

afterAll(async () => {
  await prisma.user.deleteMany({});
  await prisma.$disconnect();
});

// Route temporaire protégée pour tester le middleware
const testRouter = Router();
testRouter.get('/protected-route', authMiddleware, (req, res) => {
  res.status(200).json({ message: 'Accès autorisé' });
});
app.use('/test', testRouter);

describe('JWT Authentication', () => {
  it('Doit s\'inscrire correctement et retourner l\'utilisateur', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.role).toBe(testUser.role);
  });

  it('Doit se connecter et recevoir un token JWT', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testUser.email, password: testUser.password });

    expect(res.statusCode).toBe(200);
    token = res.body.token;
    expect(token).toBeDefined();
  });

  it('Doit refuser l\'accès à une route protégée sans token', async () => {
    const res = await request(app).get('/test/protected-route');
    expect(res.statusCode).toBe(401);
  });

  it('Doit autoriser l\'accès à une route protégée avec token', async () => {
    const res = await request(app)
      .get('/test/protected-route')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('Accès autorisé');
  });
});
