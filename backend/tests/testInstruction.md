## Tests automatisés – Jest (Backend)

Ce dossier contiendra tous les tests pour le backend :

## Authentication

### Objectif
Les tests automatisés permettent de vérifier que le backend fonctionne correctement
sans devoir tester manuellement chaque endpoint avec Postman.

Dans ce projet :
- **Postman** est utilisé pour les tests manuels
- **Jest** est utilisé pour les tests automatisés 

---

## Pourquoi Jest ?
- Compatible avec Node.js et TypeScript 
- Très utilisé avec Express
- Permet de tester :
  - les contrôleurs
  - les middlewares
  - la logique métier
- Facile à intégrer progressivement (pas obligatoire dès le début)

---

## Setup des tests (Prisma + Jest) : backend\tests\setup.ts

### beforeEach()

```ts
beforeEach(async () => {
  await prisma.user.deleteMany();
});
```
# Rôle :

- Nettoie la base de données avant chaque test
- Garantit que chaque test démarre avec un état propre
- Évite les dépendances entre tests

# Pourquoi c’est important :

- Tests fiables et reproductibles
- Pas d’influence d’un test sur un autre
- Débogage plus simple

---
### afterAll()
```ts
afterAll(async () => {
  await prisma.$disconnect();
});
```
# Rôle :

- Ferme la connexion Prisma après l’exécution de tous les tests

# Pourquoi c’est important :

- Empêche Jest de rester bloqué après les tests
- Évite les fuites de connexions à la base de données
- Assure une fin propre du processus de test

---

## Structure des tests

| Fichier              | Description                                                              |
| -------------------- | ------------------------------------------------------------------------ |
| `auth.test.ts`       | Tests d’inscription et de connexion (signup/login)                       |
| `auth.jwt.test.ts`   | Tests de génération et vérification du JWT                               |
| `middleware.test.ts` | Tests pour les middlewares d’auth (authMiddleware, roleMiddleware, etc.) |
| `prisma.test.ts`     | Tests de connexion et requêtes Prisma                                    |

> Les fichiers `.test.ts` peuvent exister même sans tests complets au début.
> Ils servent de **repères pour le développement futur**.

---

## Utilisation de Jest (principe général)

1. Écrire un fichier `*.test.ts`
2. Importer la fonction ou l’endpoint à tester
3. Lancer les tests avec :
```bash
npm test
```
* Pour exécuter un seul fichier :
```bash
npx jest tests/auth/auth.signup.test.ts
```

## Problèmes rencontrés et solutions

### 1. Jest ne détecte aucun test

**Causes possibles :**
- Mauvais nom de fichier  
- Jest mal configuré ou dossier test non inclus.

**Solutions :**
- Vérifier que le fichier se termine bien par `.test.ts`
- Vérifier que Jest est bien installé dans le backend `ts-jest`

---

### 2. Erreurs TypeScript avec Jest

**Cause possible :**
- Jest ne comprend pas TypeScript par défaut

**Solutions :**
- Utiliser `ts-jest`
- Vérifier tsconfig.json (inclure `"tests"` ou `"**/*.test.ts"`).

---

### 3. Problèmes avec Prisma et la base de données

**Causes possibles :**
- Les tests utilisent la vraie base de données  
- Connexion à la base non initialisée  

**À surveiller :**
- Ne jamais supprimer ou modifier des données réelles via les tests
- Prévoir une base de test ou des mocks ultérieurement
- Toujours deleteMany() avant les tests et $disconnect() après.
---

### 4. Conflits entre Postman et Jest

**Important à comprendre :**
- **Postman** → test manuel (pour comprendre le flux)
- **Jest** → test automatique (pour éviter les régressions)

Ils sont **complémentaires**, pas concurrents.

---

## Bonnes pratiques à respecter

- Tester une seule fonctionnalité par test (ex. signup, login, token JWT).
- Créer des données isolées pour chaque test (beforeEach).
- Nettoyer les données après les tests (afterAll).
- Documenter les tests avant de les écrire.
- Ajouter les tests progressivement au fur et à mesure du développement.
- Vérifier que les endpoints renvoient bien les bons codes HTTP et messages d’erreur.
