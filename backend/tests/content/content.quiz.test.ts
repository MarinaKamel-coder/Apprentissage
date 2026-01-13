import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import { Role } from '../../src/generated/prisma/client';

/**
 * Tests Quiz
 * ----------------
 * Vérifie création, lecture, update, suppression
 * Vérifie que seuls le propriétaire ou un admin peuvent modifier/supprimer
 * Respecte la hiérarchie Cours → Leçon → Quiz
 */

describe('Tests Quiz', () => {
  const timestamp = Date.now();
  const teacherEmail = `teacher+${timestamp}@example.com`;
  const studentEmail = `student+${timestamp}@example.com`;
  const password = 'test123';

  let teacherId: string;
  let studentId: string;
  let teacherToken: string;
  let studentToken: string;
  let quizId: string;
  let leconId: string;
  let coursId: string;

  beforeAll(async () => {
    const hashed = await hashPassword(password);

    // Nettoyage avant test
    await prisma.quiz.deleteMany({});
    await prisma.lecon.deleteMany({});
    await prisma.cours.deleteMany({});
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });
    await prisma.categorie.deleteMany({ where: { name: 'Categorie Test' } });

    // Création enseignant et étudiant
    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: Role.enseignant },
    });
    const student = await prisma.user.create({
      data: { firstName: 'Eleve', lastName: 'Test', email: studentEmail, password: hashed, role: Role.etudiant },
    });

    teacherId = teacher.id;
    studentId = student.id;

    // Création d'une catégorie
    const newCategorie = await prisma.categorie.create({ data: { name: 'Categorie Test' } });

    // Création d'un cours
    const cours = await prisma.cours.create({
      data: {
        title: 'Cours Test',
        description: 'Description du cours',
        categorieId: newCategorie.id,
        formationId: null,
        teacherId: teacherId,
      },
    });
    coursId = cours.id;

    // Création d'une leçon
    const lecon = await prisma.lecon.create({
      data: {
        title: 'Leçon Test',
        cours: { connect: { id: coursId } },
        teacher: { connect: { id: teacherId } },
      },
    });
    leconId = lecon.id;

    // Login → récupération des tokens
    const teacherRes = await request(app).post('/auth/login').send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;

    const studentRes = await request(app).post('/auth/login').send({ email: studentEmail, password });
    studentToken = studentRes.body.token;
  });

  afterAll(async () => {
    // Nettoyage après test (ordre important à cause des FK)
    if (quizId) await prisma.quiz.deleteMany({ where: { id: quizId } });
    await prisma.lecon.deleteMany({});
    await prisma.cours.deleteMany({});
    await prisma.categorie.deleteMany({ where: { name: 'Categorie Test' } });
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });
    await prisma.$disconnect();
  });

  it('Doit créer un quiz en tant qu’enseignant', async () => {
    const res = await request(app)
      .post('/quiz')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        title: 'Quiz Test',
        description: 'desc',
        leconId,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.quiz.title).toBe('Quiz Test');
    expect(res.body.quiz.teacher.id).toBe(teacherId);   // ✅ objet teacher
    expect(res.body.quiz.lecon.id).toBe(leconId);       // ✅ objet lecon

    quizId = res.body.quiz.id;
  });

  it('Doit lire le quiz créé par ID', async () => {
    const res = await request(app).get(`/quiz/${quizId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(quizId);
    expect(res.body.title).toBe('Quiz Test');
    expect(res.body.lecon.id).toBe(leconId);
  });

  it('Doit mettre à jour le quiz si propriétaire', async () => {
    const res = await request(app)
      .put(`/quiz/${quizId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Quiz Updated' });

    expect(res.statusCode).toBe(200);
    expect(res.body.quiz.title).toBe('Quiz Updated');
  });

  it('Doit refuser update si pas propriétaire', async () => {
    const res = await request(app)
      .put(`/quiz/${quizId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Hack Attempt' });

    expect(res.statusCode).toBe(403);
  });

  it('Doit supprimer le quiz si propriétaire', async () => {
    const res = await request(app)
      .delete(`/quiz/${quizId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);

    // Vérifie qu'il a vraiment été supprimé
    const check = await prisma.quiz.findUnique({ where: { id: quizId } });
    expect(check).toBeNull();
  });
});
