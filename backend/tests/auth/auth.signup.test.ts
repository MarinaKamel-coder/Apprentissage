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
  // Test création réussie d'un utilisateur
  it('Doit créer un utilisateur avec succès', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: `dominiclemay+${Date.now()}@example.com`, // email unique pour éviter les doublons
        password: 'password123',
        role: false, // étudiant
      });

    // Vérifie que le statut HTTP est 201 (créé)
    expect(res.statusCode).toBe(201);
    // Vérifie que l'email contient 'dominiclemay'
    expect(res.body.user.email).toContain('dominiclemay');
    // Vérifie que le rôle est correct
    expect(res.body.user.role).toBe(false);
    // Vérifie que le mot de passe n'est pas renvoyé dans la réponse
    expect(res.body.user).not.toHaveProperty('password');
  });

  // Test échec si l'email est déjà utilisé
  it('Doit échouer si email déjà utilisé', async () => {
    const email = `dominiclemay+duplicate@example.com`;

    // Création d'un utilisateur existant avec le même email
    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email,
        password: 'hashedpassword',
        role: true,
      },
    });

    // Tentative de création d'un utilisateur avec le même email
    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        lastName: 'Lemay',
        email,
        password: 'password123',
        role: true,
      });

    // Vérifie que le statut HTTP est 400 (requête invalide)
    expect(res.statusCode).toBe(400);
    // Vérifie que le message d'erreur est correct
    expect(res.body.message).toBe('Email already used');
  });

  // Test échec si des champs requis sont manquants
  it('Doit échouer si champs manquants', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        // lastName manquant
        firstName: 'Dominic',
        email: `dominiclemay+missing@example.com`,
        password: 'password123',
        role: false,
      });

    // Vérifie que le statut HTTP est 400 (requête invalide)
    expect(res.statusCode).toBe(400);
    // Vérifie que le message d'erreur correspond aux champs manquants
    expect(res.body.message).toBe('Champs requis manquants');
  });
});


