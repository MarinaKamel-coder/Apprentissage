# Sprint 1 - 2:
### Authentification :
* fichier `controllers/auth.controller.ts` :

Ce fichier contient la logique principale liée à l’authentification des utilisateurs.

Fonctionnalités prévues :
- Inscription (sign up)
- Connexion (sign in)
- Rafraîchissement de session
- Déconnexion

Fonctionnalités actuellement documentées :
- Vérification de l’unicité de l’email
- Hash du mot de passe avant stockage
- Vérification du mot de passe lors de la connexion

> **Note**
> L’intégration de **Stack Auth** remplacera ou complétera la gestion actuelle des tokens
> (JWT / session) dans les prochaines étapes.


---
* fichier `backend\src\utils\passwords.ts` :

Ce fichier contient les fonctions utilitaires liées à la sécurité des mots de passe.

    * hashPassword
---
 Fonction pour transformer un mot de passe en un hash sécurisé.
 Le hash est stocké dans la base de données à la place du mot de passe en clair.
 Le paramètre saltRounds définit la complexité du hash (plus grand = plus sûr mais plus lent).
 
 ```@param password - mot de passe en clair fourni par l'utilisateur```
 ```@returns Promise<string> - le mot de passe hashé```
---
    * comparePassword
---
 Fonction pour comparer un mot de passe fourni par l'utilisateur avec le hash stocké.
 Retourne true si le mot de passe correspond, false sinon.
 ```
 @param password - mot de passe en clair fourni par l'utilisateur
 @param hash - hash stocké dans la base de données
 @returns Promise<boolean> - true si correspondance, false sinon
 ```
---

* fichier `backend\src\utils\jwt.ts` :

Ce fichier contient les fonctions utililitaires repsonsables de la gestion des tokens (JWT).

`generateToken()` - crée un JWT contenant les infornations de l'utilisateur
`verifyToken()` - vérifie que le token est valide, et signé avec le secret de l'application. 



## Évolutions prévues (Sprint 1 → Sprint 2)

- Intégration de Stack Auth (CANCELLED)
- Gestion des tokens / sessions (JWT)
- Sécurisation des routes via middleware
- Gestion des autorisations CRUD 

# Sprint 3 :
### Users & Authorization : 1
* fichier `controllers/users.controller.ts` :

Ce fichier contient la logique liée à la gestion des utilisateurs et à leur **autorisation** dans l’application.

Fonctionnalités actuellement implémentées :
- Récupération de la liste des utilisateurs (`getAllUsers`)
- Récupération d’un utilisateur par ID (`getUserById`)
- Mise à jour du rôle d’un utilisateur (`updateUserRole`)
- Suppression d’un utilisateur (`deleteUser`)

> **Note**
> L’implémentation actuelle utilise **rôles basiques** (`admin`, `enseignant`, `etudiant`) pour contrôler l’accès aux routes et actions.  
> La vérification des permissions est effectuée via le **middleware `auth.middleware.ts`**, qui vérifie le rôle de l’utilisateur connecté.

---
* fichier `middlewares/auth.middleware.ts` et `middlewares/auth.roles.ts` :

Ce middleware gère l’autorisation et la sécurisation des routes.

Fonctionnalités actuelles :
- Vérification du JWT dans les headers (`Authorization`)
- Extraction de l’utilisateur connecté depuis le token
- Vérification que l’utilisateur a le rôle nécessaire pour accéder à la route

> **Note**
> Cette structure permet d’avoir des vérifications simples de rôle (ex. seulement `admin` peut supprimer un utilisateur).

---
* fichiers `routes/users.routes.ts` :

Ce fichier définit les routes utilisateurs sécurisées :

- `GET /users` → accessible aux `admin` et `enseignant`
- `GET /users/:id` → accessible à tous utilisateurs authentifiés
- `PATCH /users/:id/role` → accessible seulement aux `admin`
- `DELETE /users/:id` → accessible seulement aux `admin`

> **Note**
> Ces routes permettent de tester la gestion basique des permissions et autorisations avant de passer à un système CRUD plus fin.

---

### Évolutions prévues (Sprint 3 → Sprint 4)

- Passage à un **système de permissions CRUD** par entité (ex. `lecons:create`, `section:update`)  
- Séparation claire des rôles et permissions : `admin`, `enseignant`, `etudiant`  
- Gestion des autorisations fines pour chaque route / action  

# Sprint 4–5 :
### Content Management & Full CRUD Architecture

#### fichiers `controllers/*.controller.ts`

Durant les sprints 4 et 5, le backend a été étendu pour gérer **l’ensemble du contenu pédagogique** via une architecture CRUD complète et cohérente.

Les contrôleurs ont été **séparés par domaine** afin de respecter une structure claire, modulaire et maintenable.

Contrôleurs implémentés :
- `cours.controller.ts`
- `formation.controller.ts`
- `lecon.controller.ts`
- `quiz.controller.ts`
- `question.controller.ts`
- `user.controller.ts`

---

### Gestion des formations (`formation.controller.ts`)
Fonctionnalités implémentées :
- Création d’une formation
- Lecture de toutes les formations et par ID
- Mise à jour d’une formation
- Suppression d’une formation
- Vérification des permissions (enseignant / admin)

---

### Gestion des cours (`cours.controller.ts`)
Fonctionnalités implémentées :
- Création d’un cours lié à une formation
- Lecture de tous les cours et par ID
- Mise à jour d’un cours
- Suppression d’un cours
- Vérification de l’existence de la formation parente

> **Note**  
> Un cours ne peut exister que s’il est rattaché à une formation valide.

---

### Gestion des leçons (`lecon.controller.ts`)
Fonctionnalités implémentées :
- Création d’une leçon liée à un cours
- Lecture de toutes les leçons et par ID
- Mise à jour d’une leçon
- Suppression d’une leçon
- Vérification de la hiérarchie **Formation → Cours → Leçon**

---

### Gestion des quizzes (`quiz.controller.ts`)
Fonctionnalités implémentées :
- Création d’un quiz lié à une leçon
- Lecture d’un quiz par ID
- Mise à jour d’un quiz par le propriétaire ou un admin
- Suppression d’un quiz par le propriétaire ou un admin
- Vérification que seul l’enseignant créateur peut modifier le quiz

---

### Gestion des questions (`question.controller.ts`)
Fonctionnalités implémentées :
- Création de questions liées à un quiz
- Lecture de toutes les questions
- Lecture d’une question par ID
- Lecture des questions d’un quiz
- Mise à jour d’une question
- Suppression d’une question
- Vérification des permissions enseignant / admin

---

### Gestion des utilisateurs (`user.controller.ts`)
Fonctionnalités implémentées :
- Lecture de la liste des utilisateurs
- Lecture d’un utilisateur par ID
- Mise à jour du rôle d’un utilisateur
- Suppression d’un utilisateur
- Sécurisation des routes via rôles (`admin`, `enseignant`, `etudiant`)

---

### Structure hiérarchique du contenu
Le système respecte strictement la hiérarchie suivante :
```
Formation
└── Cours
└── Leçon
└── Quiz
└── Question
```

Chaque niveau vérifie l’existence du niveau parent avant toute création ou modification.

---

### Sécurité & autorisation
- Utilisation du middleware `authMiddleware`
- Gestion des permissions via `requireRole`
- Protection des routes sensibles (création, mise à jour, suppression)
- Vérification de la propriété des ressources (quiz et questions)

---

### Mise à jour de la base de données
- Modèles Prisma mis à jour pour refléter la hiérarchie complète
- Relations et clés étrangères vérifiées
- Contraintes d’intégrité respectées
- Migrations testées et validées

---

### Tests automatisés
- Tests unitaires (Vitest) et d’intégration pour **tous les CRUD**
- Vérification des rôles et permissions
- Vérification de la cohérence des relations
- Nettoyage contrôlé de la base de données après tests

> **Note**  
> Tous les tests passent avec succès , confirmant la stabilité du backend avec l’architecture mise en place.
