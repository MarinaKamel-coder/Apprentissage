import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Tests Signup', () => {
  it('Doit créer un utilisateur avec succès', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: `dominiclemay+${Date.now()}@example.com`, // unique email
        password: 'password123',
        role: false, // étudiant
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toContain('dominiclemay');
    expect(res.body.user.role).toBe(false);
    expect(res.body.user).not.toHaveProperty('password'); // on ne renvoie pas le mot de passe
  });

  it('Doit échouer si email déjà utilisé', async () => {
    const email = `dominiclemay+duplicate@example.com`;

    // Crée un utilisateur existant
    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email,
        password: 'hashedpassword',
        role: true,
      },
    });

    const res = await request(app)
      .post('/auth/signup')
      .send({
        firstName: 'Dominic',
        lastName: 'Lemay',
        email,
        password: 'password123',
        role: true,
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email already used');
  });

  it('Doit échouer si champs manquants', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send({
        // no lastName
        firstName: 'Dominic',
        email: `dominiclemay+missing@example.com`,
        password: 'password123',
        role: false,
      });


    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Champs requis manquants');
  });
});

