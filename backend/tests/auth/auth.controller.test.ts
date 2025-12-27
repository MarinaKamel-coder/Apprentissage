import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { Role } from '../../src/generated/prisma/client';

// Données utilisateur pour les tests
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'test@example.com',
  password: 'Password123!',
  role: Role.etudiant, // rôle étudiant via l'enum Prisma
};

describe('Tests Auth Controller', () => {
  beforeAll(async () => {
    // Nettoyer les tables dépendantes avant les tests pour éviter les erreurs de FK
    await prisma.section.deleteMany();
    await prisma.lecons.deleteMany();
    await prisma.formation.deleteMany();
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  afterAll(async () => {
    // Nettoyer les tables après les tests
    await prisma.section.deleteMany();
    await prisma.lecons.deleteMany();
    await prisma.formation.deleteMany();
    await prisma.user.deleteMany({ where: { email: testUser.email } });
    await prisma.$disconnect();
  });

  // Test pour vérifier que l'inscription fonctionne correctement
  it('Doit s\'inscrire correctement', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);
    
    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
    expect(res.body.user.role).toBe(testUser.role);
  });

  // Test pour vérifier qu'un email déjà utilisé renvoie une erreur
  it('Doit renvoyer 400 pour signup avec email existant', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email déjà utilisé');
  });
});




