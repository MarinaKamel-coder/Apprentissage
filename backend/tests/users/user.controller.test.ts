import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'; // vi pour les mocks
import prisma from '../../src/prisma/client'; 
import * as userController from '../../src/controllers/user.controller'; 

describe('User Controller', () => {
  let testUserId: string; // Stockera l'ID de l'utilisateur créé pour les tests

  // Avant tous les tests, créer un utilisateur de test
  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: 'testuser@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        role: 'etudiant',
      },
    });
    testUserId = user.id; // On garde son ID pour les tests suivants
  });

  // Après tous les tests, supprimer l'utilisateur créé
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: 'testuser@example.com' } });
  });

  it('devrait retourner un utilisateur par son ID', async () => {
    // Création de l'objet req simulé
    const req: any = { 
      params: { id: testUserId }, 
      user: { id: testUserId, role: 'etudiant' } // L'utilisateur connecté
    };

    // Création de l'objet res simulé avec vi.fn pour mocker les méthodes
    const res: any = { 
      status: vi.fn(() => res), // status renvoie res pour permettre le chainage
      json: vi.fn()
    };

    // Appel de la fonction du controller
    await userController.getUserById(req, res);

    // Vérifications
    expect(res.status).toHaveBeenCalledWith(200); // Code HTTP attendu
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ user: expect.objectContaining({ email: 'testuser@example.com' }) })
    ); // L'utilisateur retourné doit avoir le même email
  });

  it('devrait refuser l\'accès si un étudiant essaie d\'accéder à un autre étudiant', async () => {
    const req: any = { 
      params: { id: 'fakeid' }, // ID d'un autre utilisateur inexistant
      user: { id: testUserId, role: 'etudiant' } // L'utilisateur connecté
    };

    const res: any = { 
      status: vi.fn(() => res), 
      json: vi.fn()
    };

    await userController.getUserById(req, res);

    expect(res.status).toHaveBeenCalledWith(403); // Accès refusé
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.any(String) }) // Message d'erreur présent
    );
  });
});