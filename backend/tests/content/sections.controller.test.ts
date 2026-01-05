import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import prisma from '../../src/prisma/client.js';
import * as sectionController from '../../src/controllers/content.controller.js';
import { Role } from '../../src/generated/prisma/client.js';

describe('Section Controller', () => {
  let teacherId: string;
  let formationId: string;
  let leconId: string;
  let sectionId: string;

  // Création enseignant → formation → leçon
  beforeAll(async () => {
    const teacher = await prisma.user.create({
      data: {
        email: `teacher3+${Date.now()}@example.com`, // email unique
        password: 'password123',
        firstName: 'Teacher3',
        lastName: 'Test',
        role: Role.enseignant,
      },
    });
    teacherId = teacher.id;

    const formation = await prisma.formation.create({
      data: { title: 'Formation 3', description: 'Desc', teacherId }
    });
    formationId = formation.id;

    const lecon = await prisma.lecons.create({
      data: { title: 'Leçon 3', category: 'Science', formationId }
    });
    leconId = lecon.id;
  });

  // Nettoyage après les tests
  afterAll(async () => {
    // Supprimer d'abord les sections pour respecter les FK
    if (leconId) await prisma.section.deleteMany({ where: { leconId } });

    // Supprimer leçons et formations de façon sécurisée
    if (leconId) await prisma.lecons.deleteMany({ where: { id: leconId } });
    if (formationId) await prisma.formation.deleteMany({ where: { id: formationId } });
    if (teacherId) await prisma.user.deleteMany({ where: { id: teacherId } });

    await prisma.$disconnect();
  });

  it('Doit créer une section', async () => {
    const req: any = { 
      body: { title: 'Section Test', content: 'Contenu', leconId }, 
      user: { id: teacherId, role: Role.enseignant } 
    };
    const res: any = { status: vi.fn(() => res), json: vi.fn() };

    await sectionController.createSection(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ 
      section: expect.objectContaining({ title: 'Section Test' }) 
    }));

    sectionId = res.json.mock.calls[0][0].section.id;
  });
});
