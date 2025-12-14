## Tests automatisés – Jest (Backend)

Ce dossier contiendra tous les tests pour le backend :

## Authentication

### Objectif
Les tests automatisés permettent de vérifier que le backend fonctionne correctement
sans devoir tester manuellement chaque endpoint avec Postman.

Dans ce projet :
- **Postman** est utilisé pour les tests manuels
- **Jest** est utilisé pour les tests automatisés côté backend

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

Exemples :
- `auth.test.ts` → tests d’inscription et de connexion
- `middleware.test.ts` → tests des middlewares d’authentification
- `prisma.test.ts` → tests de connexion à la base de données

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

## Problèmes rencontrés et solutions

### 1. Jest ne détecte aucun test

**Causes possibles :**
- Mauvais nom de fichier  
- Mauvais dossier  

**Solutions :**
- Vérifier que le fichier se termine bien par `.test.ts`
- Vérifier que Jest est bien installé dans le backend

---

### 2. Erreurs TypeScript avec Jest

**Cause possible :**
- Jest ne comprend pas TypeScript par défaut

**Solutions :**
- Utiliser `ts-jest`
- Vérifier que le fichier `tsconfig.json` est correctement configuré

---

### 3. Problèmes avec Prisma et la base de données

**Causes possibles :**
- Les tests utilisent la vraie base de données  
- Connexion à la base non initialisée  

**À surveiller :**
- Ne jamais supprimer ou modifier des données réelles via les tests
- Prévoir une base de test ou des mocks ultérieurement

---

### 4. Conflits entre Postman et Jest

**Important à comprendre :**
- **Postman** → test manuel (pour comprendre le flux)
- **Jest** → test automatique (pour éviter les régressions)

Ils sont **complémentaires**, pas concurrents.

---

## Bonnes pratiques à respecter

- Commencer par documenter avant d’écrire les tests
- Tester une seule chose par test
- Ne pas tester toute l’application d’un coup
- Ajouter les tests progressivement
