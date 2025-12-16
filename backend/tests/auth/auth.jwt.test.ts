/**
 * Tests pour vérifier l'intégration du JWT
 * - Vérifie que le token est généré après login
 * - Vérifie que les routes protégées nécessitent un token
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import jwt from 'jsonwebtoken';
import { authMiddleware } from '../../src/middlewares/auth.middleware'; // Middleware pour vérifier JWT

// Données utilisateur pour les tests
const testUser = {
  firstName: 'JWT',
  lastName: 'Tester',
  email: 'jwttest@example.com',
  password: 'Password123!',
  role: false, // rôle étudiant
};

let token: string;

// Avant tous les tests : nettoyage de la table User
beforeAll(async () => {
  await prisma.user.deleteMany({});
});

// Après tous les tests : nettoyage et fermeture de la connexion Prisma
afterAll(async () => {
  await prisma.user.deleteMany({});
  await prisma.$disconnect();
});

// Création d'une route temporaire protégée pour tester le middleware JWT
import { Router } from 'express';
const testRouter = Router();
testRouter.get('/protected-route', authMiddleware, (req, res) => {
  // Si le middleware autorise l'accès, on renvoie un message
  res.status(200).json({ message: 'Accès autorisé' });
});
app.use('/test', testRouter); // La route complète sera /test/protected-route

describe('JWT Authentication', () => {
  // Test pour l'inscription
  it('Doit s\'inscrire correctement et retourner l\'utilisateur', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser); // Envoi des données utilisateur

    // Vérifie que le statut HTTP est 201 (créé)
    expect(res.statusCode).toBe(201);
    // Vérifie que l'email renvoyé correspond à l'utilisateur testé
    expect(res.body.user.email).toBe(testUser.email);
  });

  // Test pour la connexion et la génération du token
  it('Doit se connecter et recevoir un token JWT', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    // Vérifie que la connexion a réussi
    expect(res.statusCode).toBe(200);
    // On récupère le token JWT renvoyé par le controller
    token = res.body.token;

    // Vérifie que le token est défini
    expect(token).toBeDefined();
  });

  // Test pour vérifier l'accès refusé sans token
  it('Doit refuser l\'accès à une route protégée sans token', async () => {
    const res = await request(app)
      .get('/test/protected-route'); // Appel à la route protégée
    // Vérifie que le statut HTTP est 401 (non autorisé)
    expect(res.statusCode).toBe(401);
  });

  // Test pour vérifier l'accès autorisé avec un token valide
  it('Doit autoriser l\'accès à une route protégée avec token', async () => {
    const res = await request(app)
      .get('/test/protected-route')
      .set('Authorization', `Bearer ${token}`); // Envoi du token dans le header
    // Vérifie que le statut HTTP est 200 (OK)
    expect(res.statusCode).toBe(200);
    // Vérifie que le message renvoyé est correct
    expect(res.body.message).toBe('Accès autorisé');
  });
});


