import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

// Données utilisateur pour les tests
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'test@example.com',
  password: 'Password123!',
  role: false, // rôle étudiant
};

describe('Tests Auth Controller', () => {
  // Test pour vérifier que l'inscription fonctionne correctement
  it('Doit s\'inscrire correctement', async () => {
    const res = await request(app)
      .post('/auth/signup')  // Appel à la route signup
      .send(testUser);       // Envoi des données utilisateur
    
    // Vérifie que le statut HTTP est 201 (créé)
    expect(res.statusCode).toBe(201);
    // Vérifie que l'email renvoyé correspond à l'email envoyé
    expect(res.body.user.email).toBe(testUser.email);
  });

  // Test pour vérifier qu'un email déjà utilisé renvoie une erreur
  it('Doit renvoyer 400 pour signup avec email existant', async () => {
    // On tente de créer le même utilisateur à nouveau
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    // Vérifie que le statut HTTP est 400 (mauvaise requête)
    expect(res.statusCode).toBe(400);
    // Vérifie que le message d'erreur correspond à l'email déjà utilisé
    expect(res.body.message).toBe('Email already used');
  });
});



