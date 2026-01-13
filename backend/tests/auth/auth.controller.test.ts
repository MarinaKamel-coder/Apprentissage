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
  role: Role.etudiant,
};

describe('Tests Auth Controller', () => {
  beforeAll(async () => {
    // Nettoie les tables liées pour éviter les erreurs de clés étrangères
    await prisma.lecon.deleteMany();
    await prisma.cours.deleteMany();
    await prisma.formation.deleteMany();
    await prisma.user.deleteMany({ where: { email: testUser.email } });
  });

  afterAll(async () => {
    // Nettoyage final
    await prisma.lecon.deleteMany();
    await prisma.cours.deleteMany();
    await prisma.formation.deleteMany();
    await prisma.user.deleteMany({ where: { email: testUser.email } });
    await prisma.$disconnect();
  });

  it('Doit s\'inscrire correctement', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    // Vérifie que l'inscription crée bien l'user
    try {
      expect(res.statusCode).toBe(201);
      expect(res.body.user.email).toBe(testUser.email);
      expect(res.body.user.role).toBe(testUser.role);
    } catch (err) {
      console.error("Échec test signup :", err);
      throw err;
    }
  });

  it('Doit renvoyer 400 pour signup avec email existant', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    // Doit échouer car l’email existe déjà
    try {
      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('Email déjà utilisé');
    } catch (err) {
      console.error("Échec test signup email existant :", err);
      throw err;
    }
  });
});





