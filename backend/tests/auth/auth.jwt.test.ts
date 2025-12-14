/**
 * tests/auth/auth.jwt.test.ts
 *
 * Tests pour vérifier l'intégration du JWT
 * - Vérifie que le token est généré après login
 * - Vérifie que les routes protégées nécessitent un token
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import jwt from 'jsonwebtoken';
import { authMiddleware } from '../../src/middlewares/auth.middleware'; // si tu l'as

const testUser = {
  firstName: 'JWT',
  lastName: 'Tester',
  email: 'jwttest@example.com',
  password: 'Password123!',
  role: false, // étudiant
};

let token: string;

// Avant tous les tests : nettoyer la base
beforeAll(async () => {
  await prisma.user.deleteMany({});
});

// Après tous les tests : nettoyer et déconnecter Prisma
afterAll(async () => {
  await prisma.user.deleteMany({});
  await prisma.$disconnect();
});

// Créons une route temporaire protégée pour tester le middleware
import { Router } from 'express';
const testRouter = Router();
testRouter.get('/protected-route', authMiddleware, (req, res) => {
  res.status(200).json({ message: 'Accès autorisé' });
});
app.use('/test', testRouter); // La route complète sera /test/protected-route

describe('JWT Authentication', () => {
  it('Doit s\'inscrire correctement et retourner l\'utilisateur', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);
    
    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
  });

  it('Doit se connecter et recevoir un token JWT', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(res.statusCode).toBe(200);
    // On utilise le token renvoyé par le controller login
    token = res.body.token;

    expect(token).toBeDefined();
  });

  it('Doit refuser l\'accès à une route protégée sans token', async () => {
    const res = await request(app)
      .get('/test/protected-route'); // chemin correct avec /test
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

