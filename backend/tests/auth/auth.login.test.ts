/**
 * tests/auth/auth.login.test.ts
 *
 * Tests pour vérifier le fonctionnement du login
 * - Connexion réussie avec email et mot de passe correct
 * - Échec avec mot de passe incorrect
 * - Échec si utilisateur inexistant
 * - Échec si champs requis manquants
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import { Role } from '../../src/generated/prisma/client';

describe('Tests Login', () => {
  const testEmail = `dominiclemay+${Date.now()}@example.com`;
  const testPassword = 'password123';

  // Création d'un utilisateur avant les tests
  beforeAll(async () => {
    const hashed = await hashPassword(testPassword);

    // Supprimer l'utilisateur si déjà présent pour éviter conflit unique
    await prisma.user.deleteMany({ where: { email: testEmail } });

    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: testEmail,
        password: hashed,
        role: Role.etudiant, // Utilisation de l'enum Role
      },
    });
  });

  // Nettoyage après les tests
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  // Connexion réussie
  it('Doit se connecter avec succès et recevoir un token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testEmail, password: testPassword });

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe(testEmail);
    expect(res.body.user.role).toBe('etudiant');
    expect(res.body.token).toBeDefined();
  });

  // Échec mot de passe incorrect
  it('Doit échouer avec mot de passe incorrect', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testEmail, password: 'wrongpassword' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Mot de passe incorrect');
  });

  // Échec utilisateur inexistan
  it('Doit échouer si utilisateur inexistant', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'notfound@example.com', password: 'password123' });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Utilisateur introuvable');
  });

  // Échec champs requis manquants
  it('Doit échouer si champs manquants', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: '', password: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email et mot de passe requis');
  });
});
