/**
 * tests/auth/auth.login.test.ts
 *
 * Tests pour vérifier le fonctionnement du login
 * - Connexion réussie avec email et mot de passe corrects
 * - Échec avec mot de passe incorrect
 * - Échec si utilisateur inexistant
 * - Échec si champs manquants
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';

describe('Tests Login', () => {
  // Avant tous les tests : création d'un utilisateur pour tester le login
  beforeAll(async () => {
    // Nettoyage de tous les utilisateurs existants
    await prisma.user.deleteMany();

    // Création d'un utilisateur avec mot de passe hashé
    const hashed = await hashPassword('password123');
    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: 'dominiclemay@example.com',
        password: hashed,
        role: false, // étudiant
      },
    });
  });

  // Après tous les tests : nettoyage et fermeture de la connexion Prisma
  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  // Test connexion réussie
  it('Doit se connecter avec succès et recevoir un token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'dominiclemay@example.com',
        password: 'password123',
      });

    // Vérifie que le statut HTTP est 200 (OK)
    expect(res.statusCode).toBe(200);
    // Vérifie que l'email renvoyé correspond à l'utilisateur
    expect(res.body.user.email).toBe('dominiclemay@example.com');
    // Vérifie que le token JWT est généré
    expect(res.body.token).toBeDefined();
  });

  // Test connexion échouée : mot de passe incorrect
  it('Doit échouer avec mot de passe incorrect', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'dominiclemay@example.com',
        password: 'wrongpassword',
      });

    // Vérifie que le statut HTTP est 401 (non autorisé)
    expect(res.statusCode).toBe(401);
    // Vérifie que le message d'erreur est correct
    expect(res.body.message).toBe('Invalid credentials');
  });

  // Test connexion échouée : utilisateur inexistant
  it('Doit échouer si utilisateur inexistant', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'notfound@example.com',
        password: 'password123',
      });

    // Vérifie que le statut HTTP est 404 (non trouvé)
    expect(res.statusCode).toBe(404);
    // Vérifie que le message d'erreur est correct
    expect(res.body.message).toBe('User not found');
  });

  // Test connexion échouée : champs manquants
  it('Doit échouer si champs manquants', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: '',
        password: '',
      });

    // Vérifie que le statut HTTP est 400 (requête invalide)
    expect(res.statusCode).toBe(400);
    // Vérifie que le message d'erreur est correct
    expect(res.body.message).toBe('Email et mot de passe requis');
  });
});

