import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import { Role } from '../../src/generated/prisma/client';

/**
 * Tests Leçon
 * ----------------
 * - Vérifie création, lecture (publique), update, suppression
 * - Vérifie que seuls le propriétaire (enseignant) ou un admin peuvent modifier/supprimer
 */

describe('Tests Leçon', () => {
  const timestamp = Date.now();
  const teacherEmail = `teacher+${timestamp}@example.com`;
  const studentEmail = `student+${timestamp}@example.com`;
  const password = 'test123';

  let teacherId: string;
  let teacherToken: string;
  let studentId: string;
  let studentToken: string;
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
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });

    // Création enseignant
    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: Role.enseignant },
    });
    teacherId = teacher.id;

    const teacherRes = await request(app).post('/auth/login').send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;

    // Création étudiant
    const student = await prisma.user.create({
      data: { firstName: 'Eleve', lastName: 'Test', email: studentEmail, password: hashed, role: Role.etudiant },
    });
    studentId = student.id;

    const studentRes = await request(app).post('/auth/login').send({ email: studentEmail, password });
    studentToken = studentRes.body.token;

    // Création formation
    const formation = await prisma.formation.create({ data: { title: 'Formation Test', description: 'desc', teacherId } });
    formationId = formation.id;

    // Création catégorie
    const categorie = await prisma.categorie.create({ data: { name: 'Catégorie Test' } });
    categorieId = categorie.id;

    // Création cours
    const cours = await prisma.cours.create({
      data: { title: 'Cours Test', description: 'desc', teacherId, formationId, categorieId },
    });
    coursId = cours.id;
  });

  afterAll(async () => {
    // Nettoyage complet après test
    await prisma.lecon.deleteMany({});
    await prisma.cours.deleteMany({});
    await prisma.formation.deleteMany({});
    await prisma.categorie.deleteMany({});
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });
    await prisma.$disconnect();
  });

  // Création d'une leçon
  it('Doit créer une leçon en tant qu’enseignant', async () => {
    const res = await request(app)
      .post('/lecons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'Leçon Test',
        body: 'Contenu de la leçon',
        videoUrl: 'https://youtu.be/example',
        coursId,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.lecon.title).toBe('Leçon Test');
    expect(res.body.lecon.coursId).toBe(coursId);
    leconId = res.body.lecon.id;
  });

  // Lecture publique
  it('Doit lire la leçon créée (publique)', async () => {
    const res = await request(app).get(`/lecons/${leconId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(leconId);
    expect(res.body.title).toBe('Leçon Test');
    expect(res.body.body).toBe('Contenu de la leçon');
    expect(res.body.videoUrl).toBe('https://youtu.be/example');
  });

  // Mise à jour par propriétaire
  it('Doit mettre à jour la leçon si propriétaire', async () => {
    const res = await request(app)
      .put(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Leçon Modifiée', body: 'Nouveau contenu' });

    expect(res.statusCode).toBe(200);
    expect(res.body.lecon.title).toBe('Leçon Modifiée');
    expect(res.body.lecon.body).toBe('Nouveau contenu');
  });

  // Mise à jour par non-propriétaire (doit échouer)
  it('Doit refuser la mise à jour si pas propriétaire', async () => {
    const res = await request(app)
      .put(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Hack attempt' });

    expect(res.statusCode).toBe(403);
  });

  // Suppression par propriétaire
  it('Doit supprimer la leçon si propriétaire', async () => {
    const res = await request(app)
      .delete(`/lecons/${leconId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
  });

  // Suppression par non-propriétaire (doit échouer)
  it('Doit refuser la suppression si pas propriétaire', async () => {
    // Créons une nouvelle leçon
    const newLeconRes = await request(app)
      .post('/lecons')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Leçon 2', body: 'Contenu 2', coursId });
    const newLeconId = newLeconRes.body.lecon.id;

    const res = await request(app)
      .delete(`/lecons/${newLeconId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.statusCode).toBe(403);
  });
});
