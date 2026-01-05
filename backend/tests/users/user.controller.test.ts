import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import prisma from '../../src/prisma/client';
import * as userController from '../../src/controllers/user.controller'; 

describe('User Controller', () => {
  let testUserId: string;

  beforeAll(async () => {
    // Création d'un user test
    const user = await prisma.user.create({
      data: {
        email: 'testuser@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        role: 'etudiant',
      },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: 'testuser@example.com' } });
  });

  it('should return user by id', async () => {
    const req: any = { params: { id: testUserId }, user: { id: testUserId, role: 'etudiant' } };
    const res: any = { status: vi.fn(() => res), json: vi.fn() };

    await userController.getUserById(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ user: expect.objectContaining({ email: 'testuser@example.com' }) })
    );
  });

  it('should forbid access if student tries to get another student', async () => {
    const req: any = { params: { id: 'fakeid' }, user: { id: testUserId, role: 'etudiant' } };
    const res: any = { status: vi.fn(() => res), json: vi.fn() };

    await userController.getUserById(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.any(String) })
    );
  });
});
