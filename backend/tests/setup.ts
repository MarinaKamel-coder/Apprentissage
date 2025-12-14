import prisma from '../src/prisma/client';

// Pour isoler les tests (Manipulation de la table user, peut me servir dans le futur)
beforeEach(async () => {
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

