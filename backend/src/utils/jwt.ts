import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

export const generateToken = (playload: object) => {
    return jwt.sign(playload, JWT_SECRET, { expiresIn: '1h'});
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};