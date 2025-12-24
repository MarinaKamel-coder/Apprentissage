import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

// Données utilisateur pour les tests
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'test@example.com',
  password: 'Password123!',
  role: 'etudiant', // rôle étudiant (string)
};

describe('Tests Auth Controller', () => {
  beforeAll(async () => {
    // Nettoyer les utilisateurs avant les tests
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    // Nettoyer et fermer la connexion Prisma après les tests
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  // Test pour vérifier que l'inscription fonctionne correctement
  it('Doit s\'inscrire correctement', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);
    
    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.role).toBe(testUser.role); // vérifier le rôle
  });

  // Test pour vérifier qu'un email déjà utilisé renvoie une erreur
  it('Doit renvoyer 400 pour signup avec email existant', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email déjà utilisé'); // message en français
  });
});



