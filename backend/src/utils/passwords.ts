import bcrypt from 'bcrypt' ;
/**
 * TODO:
 * - Fonction pour hasher les mots de passe (bcrypt)
 * - Fonction pour comparer mot de passe + hash
 * - Utiliser dans signup / login
 */

// le hashing de Password 
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10; // Complexité du hash
  return await bcrypt.hash(password, saltRounds);
};

// comparaison de passwords

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};