import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'test@example.com',
  password: 'Password123!',
  role: false,
};

describe('Tests Auth Controller', () => {
  it('Doit s\'inscrire correctement', async () => {
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);
    
    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(testUser.email);
  });

  it('Doit renvoyer 400 pour signup avec email existant', async () => {
    // On tente de créer le même utilisateur à nouveau
    const res = await request(app)
      .post('/auth/signup')
      .send(testUser);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email already used');
  });
});


