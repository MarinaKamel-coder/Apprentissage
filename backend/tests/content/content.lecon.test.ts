import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import { Role } from '../../src/generated/prisma/client';

/**
 * Tests Leçon
 * ----------------
 * - Vérifie création, lecture, update, suppression
 * - Vérifie que seuls le propriétaire (enseignant) ou un admin peuvent modifier/supprimer
 */

describe('Tests Leçon', () => {
  const timestamp = Date.now();
  const teacherEmail = `teacher+${timestamp}@example.com`;
  const password = 'test123';

  let teacherId: string;
  let teacherToken: string;
  let formationId: string;
  let categorieId: string;
  let coursId: string;
  let leconId: string;

  beforeAll(async () => {
    const hashed = await hashPassword(password);

    // Nettoyage complet avant test
    await prisma.lecon.deleteMany({});
    await prisma.cours.deleteMany({});
    await prisma.formation.deleteMany({});
    await prisma.categorie.deleteMany({});
    await prisma.user.deleteMany({ where: { email: teacherEmail } });

    // Création de l'enseignant
    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: Role.enseignant },
    });
    teacherId = teacher.id;

    // Connexion pour récupérer le token JWT
    const teacherRes = await request(app).post('/auth/login').send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;

    // Création d'une formation
    const formation = await prisma.formation.create({
      data: { title: 'Formation Test', description: 'desc', teacherId },
    });
    formationId = formation.id;

    // Création d'une catégorie
    const categorie = await prisma.categorie.create({
      data: { name: 'Catégorie Test' },
    });
    categorieId = categorie.id;

    // Création d'un cours lié à la formation et à la catégorie
    const cours = await prisma.cours.create({
      data: {
        title: 'Cours Test',
        description: 'desc',
        teacherId,
        formationId,
        categorieId,
      },
    });
    coursId = cours.id;
  });

  afterAll(async () => {
    // Nettoyage complet après test
    await prisma.lecon.deleteMany({});
    await prisma.cours.deleteMany({});
    await prisma.formation.deleteMany({});
    await prisma.categorie.deleteMany({});
    await prisma.user.deleteMany({ where: { email: teacherEmail } });
    await prisma.$disconnect();
  });

  // Test création d'une leçon
  it('Doit créer une leçon en tant qu’enseignant', async () => {
    const res = await request(app)
      .post('/lecons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Leçon Test', content: 'Contenu de la leçon', coursId });

    try {
      expect(res.statusCode).toBe(201);
      expect(res.body.lecon.title).toBe('Leçon Test');
      expect(res.body.lecon.coursId).toBe(coursId);
      leconId = res.body.lecon.id;
    } catch (err) {
      console.error("Échec du test création leçon :", err);
      throw err;
    }
  });

  // Test lecture de la leçon
  it('Doit lire la leçon créée', async () => {
    const res = await request(app)
      .get(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.id).toBe(leconId);
      expect(res.body.title).toBe('Leçon Test');
    } catch (err) {
      console.error("Échec du test lecture leçon :", err);
      throw err;
    }
  });

  // Test mise à jour par le propriétaire
  it('Doit mettre à jour la leçon si propriétaire', async () => {
    const res = await request(app)
      .put(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Leçon Modifiée' });

    try {
      expect(res.statusCode).toBe(200);
      expect(res.body.lecon.title).toBe('Leçon Modifiée');
    } catch (err) {
      console.error("Échec du test update leçon propriétaire :", err);
      throw err;
    }
  });

  // Test mise à jour par un non-propriétaire (doit échouer)
  it('Doit refuser la mise à jour si pas propriétaire', async () => {
    // Créons un autre utilisateur étudiant
    const hashed = await hashPassword(password);
    const student = await prisma.user.create({
      data: { firstName: 'Eleve', lastName: 'Test', email: `student+${timestamp}@example.com`, password: hashed, role: Role.etudiant },
    });

    const studentRes = await request(app).post('/auth/login').send({ email: student.email, password });
    const studentToken = studentRes.body.token;

    const res = await request(app)
      .put(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Hack attempt' });

    try {
      expect(res.statusCode).toBe(403); // accès refusé
    } catch (err) {
      console.error("Échec du test update leçon non-propriétaire :", err);
      throw err;
    }
  });

  // Test suppression par le propriétaire
  it('Doit supprimer la leçon si propriétaire', async () => {
    const res = await request(app)
      .delete(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    try {
      expect(res.statusCode).toBe(200);
    } catch (err) {
      console.error("Échec du test suppression leçon :", err);
      throw err;
    }
  });
});
