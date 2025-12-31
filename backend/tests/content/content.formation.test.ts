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
  let teacherToken: string;
  let studentToken: string;
  let formationId: string;

  beforeAll(async () => {
    // Hash le mot de passe pour les utilisateurs
    const hashed = await hashPassword(password);

    // Création de l'enseignant et de l'étudiant
    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: 'enseignant' },
    });
    const student = await prisma.user.create({
      data: { firstName: 'Eleve', lastName: 'Test', email: studentEmail, password: hashed, role: 'etudiant' },
    });

    teacherId = teacher.id;
    studentId = student.id;

    // Connexion pour récupérer les tokens JWT nécessaires aux tests
    const teacherRes = await request(app).post('/auth/login').send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;

    const studentRes = await request(app).post('/auth/login').send({ email: studentEmail, password });
    studentToken = studentRes.body.token;
  });

  afterAll(async () => {
    // Nettoyage : suppression des formations créées par le prof et des utilisateurs de test
    await prisma.formation.deleteMany({ where: { teacherId } });
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });
    await prisma.$disconnect();
  });

  // Test de création de formation par l'enseignant
  it('Doit créer une formation en tant qu’enseignant', async () => {
    const res = await request(app)
      .post('/formations')
      .set('Authorization', `Bearer ${teacherToken}`) // token JWT pour authentification
      .send({ title: 'Formation Vitest', description: 'desc' });

    try {
      expect(res.statusCode).toBe(201);
      expect(res.body.formation.title).toBe('Formation Vitest');
      expect(res.body.formation.teacherId).toBe(teacherId);

      // On conserve l'ID pour les tests suivants
      formationId = res.body.formation.id;
    } catch (err) {
      console.error("Échec du test création formation :", err);
      throw err;
    }
  });

  // Test de lecture de la formation créée
  it('Doit lire la formation créée', async () => {
    const res = await request(app).get(`/formations/${formationId}`);

    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(formationId);
    } catch (err) {
      console.error("Échec du test lecture formation :", err);
      throw err;
    }
  });

  // Test de mise à jour par le propriétaire (enseignant)
  it('Doit mettre à jour la formation si propriétaire', async () => {
    const res = await request(app)
      .put(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Formation Modifiée' });

    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.formation.title).toBe('Formation Modifiée');
    } catch (err) {
      console.error("Échec du test update formation propriétaire :", err);
      throw err;
    }
  });

  // Test de mise à jour refusée si utilisateur non-propriétaire
  it('Doit refuser la mise à jour si pas propriétaire', async () => {
    const res = await request(app)
      .put(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${studentToken}`) // token de l'étudiant
      .send({ title: 'Hack attempt' });

    try {
      expect(res.statusCode).toBe(403);
    } catch (err) {
      console.error("Échec du test update formation non-propriétaire :", err);
      throw err;
    }
  });

  // Test de suppression par le propriétaire (enseignant)
  it('Doit supprimer la formation si propriétaire', async () => {
    const res = await request(app)
      .delete(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    try {
      expect(res.statusCode).toBe(200);
    } catch (err) {
      console.error("Échec du test suppression formation :", err);
      throw err;
    }
  });
});

