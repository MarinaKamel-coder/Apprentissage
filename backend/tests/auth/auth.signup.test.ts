/**
 * tests/auth/auth.signup.test.ts
 *
 * Tests pour vérifier le fonctionnement du signup
 * - Création réussie d'un utilisateur
 * - Échec si l'email est déjà utilisé
 * - Échec si des champs requis sont manquants
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Tests Signup', () => {
  // Création réussie d'un utilisateur
  it('Doit créer un utilisateur avec succès', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: `dominiclemay+${Date.now()}@example.com`, // email unique
        password: 'password123',
        role: 'etudiant', // rôle string
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toContain('dominiclemay');
    expect(res.body.user.role).toBe('etudiant');
    expect(res.body.user).not.toHaveProperty('password');
  });

  // Échec si l'email est déjà utilisé
  it('Doit échouer si email déjà utilisé', async () => {
    const email = `dominiclemay+duplicate@example.com`;

    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email,
        password: 'hashedpassword',
        role: 'enseignant',
      },
    });

    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        lastName: 'Lemay',
        email,
        password: 'password123',
        role: 'enseignant',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email déjà utilisé');
  });

  // Échec si des champs requis sont manquants
  it('Doit échouer si champs manquants', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        // lastName manquant
        email: `dominiclemay+missing@example.com`,
        password: 'password123',
        role: 'etudiant',
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Champs requis manquants');
  });
});
