import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';
import { Role } from '../../src/generated/prisma/client';

/**
 * Tests Formation
 * ----------------
 * - Vérifie création, lecture, update, suppression
 * - Vérifie que seuls le propriétaire ou un admin peuvent modifier/supprimer
 */

describe('Tests Formation', () => {
  const timestamp = Date.now();
  const teacherEmail = `teacher+${timestamp}@example.com`;
  const studentEmail = `student+${timestamp}@example.com`;
  const password = 'test123';

  let teacherId: string;
  let studentId: string;
  let teacherToken: string;
  let studentToken: string;
  let formationId: string;

  beforeAll(async () => {
    const hashed = await hashPassword(password);

    // Nettoyage complet avant test pour éviter les conflits d'email ou FK
    await prisma.formation.deleteMany({});
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });

    // Création de l'enseignant et de l'étudiant
    const teacher = await prisma.user.create({
      data: { firstName: 'Prof', lastName: 'Test', email: teacherEmail, password: hashed, role: Role.enseignant },
    });
    const student = await prisma.user.create({
      data: { firstName: 'Eleve', lastName: 'Test', email: studentEmail, password: hashed, role: Role.etudiant },
    });

    teacherId = teacher.id;
    studentId = student.id;

    // Connexion pour récupérer les tokens JWT
    const teacherRes = await request(app).post('/auth/login').send({ email: teacherEmail, password });
    teacherToken = teacherRes.body.token;

    const studentRes = await request(app).post('/auth/login').send({ email: studentEmail, password });
    studentToken = studentRes.body.token;

    // Création d'une formation initiale pour test update/delete
    const formation = await prisma.formation.create({
      data: {
        title: 'Formation Vitest',
        description: 'desc',
        teacherId: teacherId,
      },
    });
    formationId = formation.id; // On stocke l'ID pour tous les tests suivants
  });

  afterAll(async () => {
    // Nettoyage complet après test
    await prisma.formation.deleteMany({ where: { teacherId } });
    await prisma.user.deleteMany({ where: { email: { in: [teacherEmail, studentEmail] } } });
    await prisma.$disconnect();
  });

  // Test lecture de la formation
  it('Doit lire la formation créée', async () => {
    const res = await request(app)
      .get(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(formationId);
  });

  // Test mise à jour par le propriétaire
  it('Doit mettre à jour la formation si propriétaire', async () => {
    const res = await request(app)
      .put(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ title: 'Formation Modifiée' });

    expect(res.statusCode).toBe(200);
    expect(res.body.formation.title).toBe('Formation Modifiée');
  });

  // Test mise à jour par un non-propriétaire (doit échouer)
  it('Doit refuser la mise à jour si pas propriétaire', async () => {
    const res = await request(app)
      .put(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Hack attempt' });

    expect(res.statusCode).toBe(403); // 403 = Forbidden
  });

  // Test suppression par le propriétaire
  it('Doit supprimer la formation si propriétaire', async () => {
    const res = await request(app)
      .delete(`/formations/${formationId}`)
      .set('Authorization', `Bearer ${teacherToken}`);

    expect(res.statusCode).toBe(200);
  });

  // Test suppression par un non-propriétaire (doit échouer)
  it('Doit refuser la suppression si pas propriétaire', async () => {
    // On recrée la formation pour ce test
    const formation = await prisma.formation.create({
      data: { title: 'Temp Formation', description: 'desc', teacherId },
    });
    const tempFormationId = formation.id;

    const res = await request(app)
      .delete(`/formations/${tempFormationId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.statusCode).toBe(403);
  });
});

