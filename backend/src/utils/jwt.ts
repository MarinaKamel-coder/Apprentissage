import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
/**
 * TODO:
 * - Créer des fonctions pour signer et vérifier les tokens JWT
 * - Définir durée d'expiration pour accessToken / refreshToken
 */

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

export const generateToken = (playload: object) => {
    return jwt.sign(playload, JWT_SECRET, { expiresIn: '1h'});
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};