import request from "supertest";
import app from "../../src/app";
import prisma from "../../src/prisma/client";
import { hashPassword } from "../../src/utils/passwords";
import { Role } from "../../src/generated/prisma/client";

describe("Tests Reponses", () => {
  const timestamp = Date.now();
  const teacherEmail = `teacher+${timestamp}@example.com`;
  const password = "test123";

  let teacherId: string;
  let teacherToken: string;
  let quizId: string;
  let questionId: string;
  let reponseId: string;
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
      data: {
        firstName: "Prof",
        lastName: "Test",
        email: teacherEmail,
        password: hashed,
        role: Role.enseignant,
      },
    });
    teacherId = teacher.id;

    const categorie = await prisma.categorie.create({
      data: { name: `Cat ${timestamp}` },
    });

    const cours = await prisma.cours.create({
      data: {
        title: "Cours Test",
        description: "Desc",
        categorieId: categorie.id,
        teacherId,
      },
    });
    coursId = cours.id;

    const lecon = await prisma.lecon.create({
      data: {
        title: "Leçon Test",
        cours: { connect: { id: coursId } },
        teacher: { connect: { id: teacherId } },
      },
    });
    leconId = lecon.id;

    const quiz = await prisma.quiz.create({
      data: {
        title: "Quiz Test",
        description: "Desc",
        teacher: { connect: { id: teacherId } },
        lecon: { connect: { id: leconId } },
      },
    });
    quizId = quiz.id;

    const question = await prisma.question.create({
      data: {
        text: "2 + 2 = ?",
        quizId,
      },
    });
    questionId = question.id;

    const teacherRes = await request(app)
      .post("/auth/login")
      .send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;
  });

  it("Doit créer une réponse", async () => {
    const res = await request(app)
      .post("/reponses")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        text: "4",
        bonneReponse: true,
        questionID: questionId,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.reponse.text).toBe("4");
    expect(res.body.reponse.bonneReponse).toBe(true);
    reponseId = res.body.reponse.id;
  });

  it("Doit lire les réponses d’une question", async () => {
    const res = await request(app).get(`/reponses/question/${questionId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.some((r: any) => r.id === reponseId)).toBe(true);
  });

  it("Doit mettre à jour une réponse", async () => {
    const res = await request(app)
      .put(`/reponses/${reponseId}`)
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        text: "Quatre",
        bonneReponse: true,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.reponse.text).toBe("Quatre");
  });

  it("Doit refuser une deuxième bonne réponse", async () => {
    const res = await request(app)
      .post("/reponses")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        text: "3",
        bonneReponse: true,
        questionID: questionId,
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/bonne réponse existe déjà/i);
  });

  it("Doit supprimer une réponse", async () => {
    const res = await request(app)
      .delete(`/reponses/${reponseId}`)
      .set("Authorization", `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
  });
});
