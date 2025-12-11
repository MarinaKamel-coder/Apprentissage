# Tests

Ce dossier contiendra tous les tests pour le backend :

## Authentication

Les tests réels seront ajoutés au fur et à mesure que l'authentification et les utilitaires seront implémentés.

- auth.test.ts → tester l'inscription, connexion et JWT
- middleware.test.ts → tester auth.middleware et authorize
- prisma.test.ts → tester la connexion à la base de données

## Note sur les fichiers `.test.ts`

Les fichiers se terminant par `.test.ts` contiennent des **tests automatisés**.  

- Ils ne sont pas exécutés dans l'application normale  
- Ils sont lancés uniquement avec le test runner (Jest)  
- Exemple : `passwords.test.ts` teste les fonctions de `utils/passwords.ts`