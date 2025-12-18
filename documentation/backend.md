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



### Évolutions prévues (Sprint 1 → Sprint 2)

- Intégration de Stack Auth (CANCELLED)
- Gestion des tokens / sessions (JWT)
- Sécurisation des routes via middleware
- Gestion des autorisations CRUD 
- 


