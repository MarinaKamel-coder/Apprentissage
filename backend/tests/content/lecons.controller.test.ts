import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import prisma from '../../src/prisma/client.js';
import * as leconController from '../../src/controllers/content.controller.js';
import { Role } from '../../src/generated/prisma/client.js';

describe('Leçon Controller', () => {
  let teacherId: string;
  let formationId: string;
  let leconId: string;

  beforeAll(async () => {
    // Créer un enseignant unique
    const teacher = await prisma.user.create({
      data: {
        email: `teacher2+${Date.now()}@example.com`,
        password: 'password123',
        firstName: 'Teacher2',
        lastName: 'Test',
        role: Role.enseignant,
      },
    });
    teacherId = teacher.id;

    // Créer une formation liée à cet enseignant
    const formation = await prisma.formation.create({
      data: {
        title: `Formation 2 ${Date.now()}`,
        description: 'Desc',
        teacherId,
      },
    });
    formationId = formation.id;
  });

  afterAll(async () => {
    // Supprimer les sections d’abord pour respecter les FK
    if (leconId) await prisma.section.deleteMany({ where: { leconId } });

    // Supprimer les leçons
    if (formationId) await prisma.lecons.deleteMany({ where: { formationId } });

    // Supprimer la formation et l’enseignant
    if (formationId) await prisma.formation.deleteMany({ where: { id: formationId } });
    if (teacherId) await prisma.user.deleteMany({ where: { id: teacherId } });

    await prisma.$disconnect();
  });

  it('Doit créer une leçon', async () => {
    // Vérifier que formationId est défini
    if (!formationId) throw new Error('formationId non défini');

    const lecon = await prisma.lecons.create({
      data: { title: 'Leçon Test', category: 'Math', formationId },
    });
    leconId = lecon.id;

    expect(lecon.title).toBe('Leçon Test');
    expect(lecon.formationId).toBe(formationId);
  });

  it('Doit retourner une leçon par ID', async () => {
    if (!leconId) throw new Error('leconId non défini');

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


