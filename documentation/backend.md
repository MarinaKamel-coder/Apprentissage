## Sprint 1 :
# Authentification :1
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
 
 @param password - mot de passe en clair fourni par l'utilisateur
 @returns Promise<string> - le mot de passe hashé
---
    * comparePassword
---
 Fonction pour comparer un mot de passe fourni par l'utilisateur avec le hash stocké.
 Retourne true si le mot de passe correspond, false sinon.
 
 @param password - mot de passe en clair fourni par l'utilisateur
 @param hash - hash stocké dans la base de données
 @returns Promise<boolean> - true si correspondance, false sinon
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

## Sprint 3 :
# Users & Authorization : 1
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
- Intégration d’un tableau de **règles ACL** pour faciliter la maintenance des permissions
