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
  beforeAll(async () => {
    await prisma.user.deleteMany();

    const hashed = await hashPassword('password123');
    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: 'dominiclemay@example.com',
        password: hashed,
        role: 'etudiant', // rôle string
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('Doit se connecter avec succès et recevoir un token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'dominiclemay@example.com', password: 'password123' });

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe('dominiclemay@example.com');
    expect(res.body.user.role).toBe('etudiant');
    expect(res.body.token).toBeDefined();
  });

  it('Doit échouer avec mot de passe incorrect', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'dominiclemay@example.com', password: 'wrongpassword' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Mot de passe incorrect');
  });

  it('Doit échouer si utilisateur inexistant', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'notfound@example.com', password: 'password123' });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('Utilisateur introuvable');
  });

  it('Doit échouer si champs manquants', async () => {
    const res = await request(app).post('/auth/login').send({ email: '', password: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email et mot de passe requis');
  });
});
