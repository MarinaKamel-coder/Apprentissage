/**
 * Tests JWT Authentication
 * - Vérifie que le token est généré après login
 * - Vérifie que les routes protégées nécessitent un token
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { authMiddleware } from '../../src/middlewares/auth.middleware';
import { Router } from 'express';
import { Role } from '../../src/generated/prisma/client';

// Données utilisateur pour les tests
const testUser = {
  firstName: 'JWT',
  lastName: 'Tester',
  email: `jwttest+${Date.now()}@example.com`, // email unique
  password: 'Password123!',
  role: Role.etudiant,
};

let token: string;

// Nettoyage avant tests
beforeAll(async () => {
  await prisma.lecon.deleteMany({});
  await prisma.cours.deleteMany({});
  await prisma.formation.deleteMany({});
  await prisma.user.deleteMany({ where: { email: testUser.email } });
});

// Nettoyage après tests
afterAll(async () => {
  await prisma.lecon.deleteMany({});
  await prisma.cours.deleteMany({});
  await prisma.formation.deleteMany({});
  await prisma.user.deleteMany({ where: { email: testUser.email } });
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
    const res = await request(app).post('/auth/signup').send(testUser);

    try {
      expect(res.statusCode).toBe(201);
      expect(res.body.user.email).toBe(testUser.email);
      expect(res.body.user.role).toBe(testUser.role);
    } catch (err) {
      console.error("Échec test signup JWT :", err);
      throw err;
    }
  });

  it('Doit se connecter et recevoir un token JWT', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testUser.email, password: testUser.password });

    try {
      expect(res.statusCode).toBe(200);
      token = res.body.token;
      expect(token).toBeDefined();
    } catch (err) {
      console.error("Échec test login JWT :", err);
      throw err;
    }
  });

  it('Doit refuser l\'accès à une route protégée sans token', async () => {
    const res = await request(app).get('/test/protected-route');

    try {
      expect(res.statusCode).toBe(401);
    } catch (err) {
      console.error("Échec test accès sans token :", err);
      throw err;
    }
  });

  it('Doit autoriser l\'accès à une route protégée avec token', async () => {
    const res = await request(app)
      .get('/test/protected-route')
      .set('Authorization', `Bearer ${token}`);

    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe('Accès autorisé');
    } catch (err) {
      console.error("Échec test accès avec token :", err);
      throw err;
    }
  });
});



