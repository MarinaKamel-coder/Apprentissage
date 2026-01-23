import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import { Role } from '../../src/generated/prisma/client';

describe('Tests Questions', () => {
  const timestamp = Date.now();
  const teacherEmail = `teacher+${timestamp}@example.com`;
  const password = 'test123';

  let teacherId: string;
  let teacherToken: string;
  let quizId: string;
  let questionId: string;
  let leconId: string;
  let coursId: string;

  beforeAll(async () => {
    const hashed = await hashPassword(password);

    await prisma.reponse.deleteMany({});
    await prisma.question.deleteMany({});
    await prisma.quiz.deleteMany({});
    await prisma.lecon.deleteMany({});
    await prisma.cours.deleteMany({});
    await prisma.user.deleteMany({ where: { email: teacherEmail } });

    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: Role.enseignant },
    });
    teacherId = teacher.id;

    const categorie = await prisma.categorie.create({ data: { name: `Cat ${timestamp}` } });
    const cours = await prisma.cours.create({
      data: { title: 'Cours Test', description: 'Desc', categorieId: categorie.id, teacherId },
    });
    coursId = cours.id;

    const lecon = await prisma.lecon.create({
      data: { title: 'Leçon Test', cours: { connect: { id: coursId } }, teacher: { connect: { id: teacherId } } },
    });
    leconId = lecon.id;

    const quiz = await prisma.quiz.create({
      data: {
        title: 'Quiz Test',
        description: 'Desc',
        teacher: { connect: { id: teacherId } },
        lecon: { connect: { id: leconId } },
      },
    });
    quizId = quiz.id;

    const teacherRes = await request(app).post('/auth/login').send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;
  });

  it('Doit créer une question avec réponses', async () => {
    const res = await request(app)
      .post('/questions')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        text: 'Quelle est la capitale de la France ?',
        quizId,
        responses: [
          { text: 'Paris', bonneReponse: true },
          { text: 'Lyon', bonneReponse: false },
          { text: 'Marseille', bonneReponse: false },
        ],
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.question.text).toBe('Quelle est la capitale de la France ?');
    expect(res.body.question.options.length).toBe(3);
    questionId = res.body.question.id;
  });

  it('Doit lire toutes les questions', async () => {
    const res = await request(app).get('/questions');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('Doit lire une question par ID', async () => {
    const res = await request(app).get(`/questions/${questionId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(questionId);
    expect(res.body.options.some((o: any) => o.bonneReponse === true)).toBe(true);
  });

  it('Doit lire toutes les questions d’un quiz', async () => {
    const res = await request(app).get(`/questions/quiz/${quizId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.some((q: any) => q.id === questionId)).toBe(true);
  });

  it('Doit mettre à jour la question + réponses', async () => {
    const res = await request(app)
      .put(`/questions/${questionId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({
        text: 'Quelle est la capitale de l’Allemagne ?',
        responses: [
          { text: 'Berlin', bonneReponse: true },
          { text: 'Munich', bonneReponse: false },
          { text: 'Hambourg', bonneReponse: false },
        ],
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.question.text).toBe('Quelle est la capitale de l’Allemagne ?');
    expect(res.body.question.options.find((o: any) => o.bonneReponse).text).toBe('Berlin');
  });

  it('Doit supprimer la question', async () => {
    const res = await request(app)
      .delete(`/questions/${questionId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
  });
});
