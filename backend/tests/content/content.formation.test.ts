import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';

describe('Tests Formation', () => {
  const teacherEmail = `teacher+${Date.now()}@example.com`;
  const studentEmail = `student+${Date.now()}@example.com`;
  const password = 'test123';

  let teacherId: string;
  let studentId: string;
  let formationId: string;

  beforeAll(async () => {
    // Hash le mot de passe et crée 2 users (enseignant + étudiant) pour les permissions
    const hashed = await hashPassword(password);

    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: 'enseignant' },
    });

    const student = await prisma.user.create({
      data: { firstName: 'Eleve', lastName: 'Test', email: studentEmail, password: hashed, role: 'etudiant' },
    });

    teacherId = teacher.id;
    studentId = student.id;
  });

  afterAll(async () => {
    // Nettoie toutes les formations créées par le prof et supprime les users de test
    await prisma.formation.deleteMany({ where: { teacherId } });
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });
    await prisma.$disconnect();
  });

  it('Doit créer une formation en tant qu’enseignant', async () => {
    const res = await request(app)
      .post('/formations')
      .send({ title: 'Formation Vitest', description: 'desc', teacherId })
      .set('Authorization', teacherId);

    // Tente la création dans la base de données
    try {
      expect(res.statusCode).toBe(201);
      expect(res.body.formation.title).toBe('Formation Vitest');
      expect(res.body.formation.teacherId).toBe(teacherId);

      formationId = res.body.formation.id;
    } catch (err) {
      // Si l’assertion plante, affiche l’erreur dans la console vitest
      console.error("Échec du test création formation :", err);
      throw err;
    }
  });

  it('Doit lire la formation créée', async () => {
    const res = await request(app).get(`/formations/${formationId}`);

    // Vérifie que la lecture fonctionne et renvoie bien l’objet attendu
    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(formationId);
    } catch (err) {
      console.error("Échec du test lecture formation :", err);
      throw err;
    }
  });

  it('Doit mettre à jour la formation si propriétaire', async () => {
    const res = await request(app)
      .put(`/formations/${formationId}`)
      .send({ title: 'Formation Modifiée' })
      .set('Authorization', teacherId);

    // Vérifie update seulement si l’enseignant est propriétaire
    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.formation.title).toBe('Formation Modifiée');
    } catch (err) {
      console.error("Échec du test update formation propriétaire :", err);
      throw err;
    }
  });

  it('Doit refuser la mise à jour si pas propriétaire', async () => {
    const res = await request(app)
      .put(`/formations/${formationId}`)
      .send({ title: 'Hack attempt' })
      .set('Authorization', studentId);

    // Ce test doit retourner 403 car l’étudiant n’a pas créé la formation
    try {
      expect(res.statusCode).toBe(403);
    } catch (err) {
      console.error("Échec du test update formation non-propriétaire :", err);
      throw err;
    }
  });

  it('Doit supprimer la formation si propriétaire', async () => {
    const res = await request(app)
      .delete(`/formations/${formationId}`)
      .set('Authorization', teacherId);

    // Teste la suppression, uniquement permise au créateur ou admin
    try {
      expect(res.statusCode).toBe(200);
    } catch (err) {
      console.error("Échec du test suppression formation :", err);
      throw err;
    }
  });
});
