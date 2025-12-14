import request from 'supertest';
import app from '../../src/server';   // no .js
import prisma from '../../src/prisma/client'; // no .js

describe('Auth API', () => {
  it('should return 200 on POST /auth/signup', async () => {
   const res = await request(app)
  .post('/auth/signup')
  .send({ 
    email: 'test@example.com', 
    password: '123456',
    firstName: 'Test',
    lastName: 'User',
    role: true,
  });
  });
});
