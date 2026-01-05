import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import prisma from '../../src/prisma/client';
import * as formationController from '../../src/controllers/content.controller';

describe('Formation Controller', () => {
  let teacherId: string;
  let formationId: string;

  beforeAll(async () => {
    const teacher = await prisma.user.create({
      data: {
        email: 'teacher@example.com',
        password: 'password123',
        firstName: 'Teacher',
        lastName: 'Test',
        role: 'enseignant',
      },
    });
    teacherId = teacher.id;
  });

  afterAll(async () => {
    await prisma.formation.deleteMany({ where: { teacherId } });
    await prisma.user.delete({ where: { id: teacherId } });
  });

  it('should create a formation', async () => {
    const req: any = { body: { title: 'Formation Test', description: 'Desc' }, user: { id: teacherId, role: 'enseignant' } };
    const res: any = { status: vi.fn(() => res), json: vi.fn() };

    await formationController.createFormation(req, res);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ formation: expect.objectContaining({ title: 'Formation Test' }) })
    );

    formationId = res.json.mock.calls[0][0].formation.id;
  });

  it('should return formation by ID', async () => {
    const req: any = { params: { id: formationId } };
    const res: any = { status: vi.fn(() => res), json: vi.fn() };

    await formationController.getFormationById(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ id: formationId }));
  });
});
