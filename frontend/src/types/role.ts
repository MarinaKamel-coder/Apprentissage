

export const Role = {
  ETUDIANT: 'etudiant',
  ENSEIGNANT: 'enseignant', 
  ADMIN: 'admin',          
} as const;

export type Role = typeof Role[keyof typeof Role];