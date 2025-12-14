import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';
import { hashPassword } from '../../src/utils/passwords';

describe('Tests Login', () => {
  beforeAll(async () => {
    // Clean up users
    await prisma.user.deleteMany();

    // Crée un utilisateur pour tester le login
    const hashed = await hashPassword('password123');
    await prisma.user.create({
      data: {
        firstName: 'Dominic',
        lastName: 'Lemay',
        email: 'dominiclemay@example.com',
        password: hashed,
        role: false,
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  it('Doit se connecter avec succès et recevoir un token', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'dominiclemay@example.com',
        password: 'password123',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe('dominiclemay@example.com');
    expect(res.body.token).toBeDefined(); // JWT généré
  });

  it('Doit échouer avec mot de passe incorrect', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'dominiclemay@example.com',
        password: 'wrongpassword',
      });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Invalid credentials');
  });

  it('Doit échouer si utilisateur inexistant', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'notfound@example.com',
        password: 'password123',
      });

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe('User not found');
  });

  it('Doit échouer si champs manquants', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: '',
        password: '',
      });


    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email et mot de passe requis');
  });
});
