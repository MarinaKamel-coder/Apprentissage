/**
 * tests/content/content.cours.test.ts
 *
 * Tests CRUD pour les cours
 */

import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import jwt from 'jsonwebtoken';

describe('Tests Cours', () => {
  let teacherToken: string;
  let teacherId: string;
  let formationId: string;
  let categorieId: string;
  let coursId: string;

  beforeAll(async () => {
    // Créer un utilisateur enseignant
    const password = await hashPassword('password123');
    const teacher = await prisma.user.create({
      data: {
        firstName: 'Teacher',
        lastName: 'Test',
        email: `teacher+${Date.now()}@example.com`,
        password,
        role: 'enseignant',
      },
    });
    teacherId = teacher.id;

    // Générer token JWT
    teacherToken = jwt.sign({ id: teacherId, role: 'enseignant' }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });

    // Créer une formation pour lier le cours
    const formation = await prisma.formation.create({
      data: { title: 'Formation Test', teacherId },
    });
    formationId = formation.id;

    // Créer une catégorie (pas de teacherId)
    const categorie = await prisma.categorie.create({
      data: { name: `Catégorie Test ${Date.now()}` },
    });
    categorieId = categorie.id;
  });

  afterAll(async () => {
    await prisma.cours.deleteMany({});
    await prisma.formation.deleteMany({});
    await prisma.categorie.deleteMany({});
    await prisma.user.deleteMany({ where: { id: teacherId }} );
    await prisma.$disconnect();
  });

  it('Doit créer un cours en tant qu’enseignant', async () => {
    const res = await request(app)
      .post('/cours')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'Cours Vitest',
        description: 'desc test',
        categorieId,
        formationId,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.cours.title).toBe('Cours Vitest');
    expect(res.body.cours.teacherId).toBe(teacherId);

    coursId = res.body.cours.id;
  });

  it('Doit lire le cours créé', async () => {
    const res = await request(app)
      .get(`/cours/${coursId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(coursId);
  });

  it('Doit mettre à jour le cours si propriétaire', async () => {
    const res = await request(app)
      .put(`/cours/${coursId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Cours Modifié' });

    expect(res.statusCode).toBe(200);
    expect(res.body.cours.title).toBe('Cours Modifié');
  });

  it('Doit refuser la mise à jour si pas propriétaire', async () => {
    // Créer un autre utilisateur
    const user = await prisma.user.create({
      data: {
        firstName: 'Other',
        lastName: 'User',
        email: `other+${Date.now()}@example.com`,
        password: await hashPassword('password123'),
        role: 'enseignant',
      },
    });
    const otherToken = jwt.sign({ id: user.id, role: 'enseignant' }, process.env.JWT_SECRET || 'secret');

    const res = await request(app)
      .put(`/cours/${coursId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hacker Update' });

    expect(res.statusCode).toBe(403); // accès refusé
  });

  it('Doit supprimer le cours si propriétaire', async () => {
    const res = await request(app)
      .delete(`/cours/${coursId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
  });
});


