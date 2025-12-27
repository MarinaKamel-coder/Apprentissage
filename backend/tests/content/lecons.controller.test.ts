import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import prisma from '../../src/prisma/client.js';
import * as leconController from '../../src/controllers/content.controller.js';
import { Role } from '../../src/generated/prisma/client.js';

describe('Leçon Controller', () => {
  let teacherId: string;
  let formationId: string;
  let leconId: string;

  // Création d'un enseignant et d'une formation avant les tests
  beforeAll(async () => {
    const teacher = await prisma.user.create({
      data: {
        email: `teacher2+${Date.now()}@example.com`, // email unique
        password: 'password123',
        firstName: 'Teacher2',
        lastName: 'Test',
        role: Role.enseignant,
      },
    });
    teacherId = teacher.id;

    const formation = await prisma.formation.create({
      data: { title: 'Formation 2', description: 'Desc', teacherId }
    });
    formationId = formation.id;
  });

  // Nettoyage après les tests
  afterAll(async () => {
    // Supprimer les sections puis les leçons pour éviter FK constraint
    await prisma.section.deleteMany({});
    if (formationId) {
      await prisma.lecons.deleteMany({ where: { formationId } });
      await prisma.formation.deleteMany({ where: { id: formationId } }); // deleteMany pour ne pas planter si déjà supprimé
    }
    if (teacherId) {
      await prisma.user.deleteMany({ where: { id: teacherId } }); // deleteMany pour sécurité
    }
    await prisma.$disconnect();
  });

  it('Doit créer une leçon', async () => {
    // Création directe via Prisma pour garantir l'ID
    const lecon = await prisma.lecons.create({
      data: { title: 'Leçon Test', category: 'Math', formationId },
    });
    leconId = lecon.id;

    expect(lecon.title).toBe('Leçon Test');
    expect(lecon.formationId).toBe(formationId);
  });

  it('Doit retourner une leçon par ID', async () => {
    const req: any = { params: { id: leconId } };
    const res: any = { status: vi.fn(() => res), json: vi.fn() };

    await leconController.getLeconById(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      id: leconId,
      title: 'Leçon Test',
      formationId,
    }));
  });
});


