import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import jwt from 'jsonwebtoken';

describe('Tests Catégories', () => {
  let adminToken: string;
  let studentToken: string;
  let adminId: string;
  let studentId: string;
  let testCategoryId: string;

  beforeAll(async () => {
    const password = await hashPassword('password123');
    const secret = process.env.JWT_SECRET || 'secret';

    // 1. Créer un Admin (ou Enseignant) pour les tests de création
    const admin = await prisma.user.create({
      data: {
        firstName: 'Admin',
        lastName: 'Test',
        email: `admin+${Date.now()}@example.com`,
        password,
        role: 'admin',
      },
    });
    adminId = admin.id;
    adminToken = jwt.sign({ id: admin.id, role: 'admin' }, secret, { expiresIn: '1h' });

    // 2. Créer un Étudiant pour tester les restrictions
    const student = await prisma.user.create({
      data: {
        firstName: 'Student',
        lastName: 'Test',
        email: `student+${Date.now()}@example.com`,
        password,
        role: 'etudiant',
      },
    });
    studentId = student.id;
    studentToken = jwt.sign({ id: student.id, role: 'etudiant' }, secret, { expiresIn: '1h' });
  });

  afterAll(async () => {
    // Nettoyage dans l'ordre des dépendances
    await prisma.categorie.deleteMany({});
    await prisma.user.deleteMany({
      where: { id: { in: [adminId, studentId] } }
    });
    await prisma.$disconnect();
  });

  it('Doit permettre à un admin de créer une catégorie', async () => {
    const categoryName = `Design ${Date.now()}`;
    const res = await request(app)
      .post('/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: categoryName });

    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe(categoryName);
    testCategoryId = res.body.id;
  });

  it('Doit refuser la création si le nom existe déjà (Unique)', async () => {
    const categoryName = `UniqueCat`;
    
    // Première création
    await prisma.categorie.create({ data: { name: categoryName } });

    // Tentative de doublon
    const res = await request(app)
      .post('/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: categoryName });

    expect(res.statusCode).toBe(400); // Bad Request
    expect(res.body.message).toMatch(/déjà/i);
  });

  it('Doit permettre à tout le monde (même étudiant) de lister les catégories', async () => {
    const res = await request(app)
      .get('/categories')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('Doit refuser la création à un étudiant', async () => {
    const res = await request(app)
      .post('/categories')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ name: 'Hacker Category' });

    expect(res.statusCode).toBe(403); // Forbidden (Forbidden par le roles.middleware)
  });

  it('Doit pouvoir supprimer une catégorie en tant qu’admin', async () => {
    // On crée une catégorie spécifique à supprimer
    const tempCat = await prisma.categorie.create({ data: { name: 'To Delete' } });

    const res = await request(app)
      .delete(`/categories/${tempCat.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    
    // Vérifier en base qu'elle n'existe plus
    const check = await prisma.categorie.findUnique({ where: { id: tempCat.id } });
    expect(check).toBeNull();
  });
});