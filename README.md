# ApprentiSsage – Plateforme Web Étudiant / Enseignant

**Slogan** : *« Votre apprentissage nous tient à cœur »*

---

## Démarrage de l’application
Pour lancer la plateforme :  

1. Clonage : git clone https://github.com/A25-DDS/rouge.git 
2. Installation : npm install

⚠️ Assurez-vous que toutes les variables d’environnement et la configuration de la base de données sont prêtes avant le lancement.
(npx prisma generate)

3. Ouvrir deux terminaux séparés (frontend et backend).  
4. Dans chaque terminal, exécuter :  

```bash
npm run dev
```


## ✨ Fonctionnalités principales (MVP et actuelles)

### Général
- **Page d’accueil** : Affiche toutes les formations et cours disponibles sur la plateforme.  
- **Authentification** : Possibilité de se connecter en tant qu’**enseignant** (créateur de contenu) ou **étudiant** (consommateur de contenu).  
- **Profil utilisateur** : Chaque utilisateur peut ajouter une **photo de profil**.  
- **Dark mode** : Thème sombre activable sur tout le site.  
- **Barre de recherche et filtres** : Présente sur chaque type de contenu pour une navigation facile.

---

### 👨‍🏫 Côté Enseignant
- **Créer et gérer :**
  - Formations  
  - Cours  
  - Leçons  
  - Quiz  
- **Publier et organiser** le contenu pour le rendre accessible aux étudiants.  
- **Gestion de classe et suivi** des étudiants inscrits à ses cours/formations.

---

### 👨‍🎓 Côté Étudiant
- **Navigation et découverte :**
  - Rechercher des formations et cours via la **barre de recherche** et les **filtres**.  
  - Consulter la liste des formations/cours disponibles.  
- **Inscription :** S’abonner à des cours ou formations.  
- **Accès au contenu :**
  - Consulter les **leçons** incluses dans les cours ou formations.  
  - Réaliser les **quiz** pendant les leçons ou en dehors pour s’auto-évaluer.  

---

### 🔗 Fonctionnalités transversales
- **Liaison entre cours, leçons et quiz** pour créer des parcours d’apprentissage complets.  
- **Interface réactive** avec filtres, recherche et dark mode pour améliorer l’expérience utilisateur.  


---

## 🎯 Portée du projet

Le **MVP actuel** se concentre sur :
- **Gestion des utilisateurs** (étudiants et enseignants).  
- **Création et publication** de contenu pédagogique (formations, cours, leçons, quiz).  
- **Consommation du contenu** par les étudiants avec **quiz interactifs**.  
- **Expérience utilisateur enrichie** :
  - Recherche avancée  
  - Filtres  
  - Dark mode

💡 Les prochaines améliorations possibles incluent : notifications, dashboards avancés, statistiques détaillées, système de discussion ou commentaires sur les cours, et gamification.
















<!-- # Titre de l'Application
Plateforme Web Étudiant / Enseignant (ApprentiSsage)

## Slogan
Votre apprentissage nous tient à cœur

### démarrage de l'app :
lancez le serveur frontend/backend dans  deux terminaux au même temps, utilise la commande :
```powershell
npm run dev
```

---

## Fonctions de Base
- **L’étudiant reçoit du contenu** : Les étudiants peuvent consulter les cours, les quiz et les contenus liés  
- **L’enseignant propose du contenu** : Les enseignants peuvent créer et partager des cours, des quiz et gérer les classes  
- **Inclusion de quiz** : Les enseignants peuvent ajouter des quiz aux leçons, les étudiants peuvent les compléter  
- **Suivi de progression** : Suivi de la progression des étudiants et des résultats aux quiz  
- **Lien de contenu** : Les leçons et quiz peuvent être liés pour former un cours complet  

---

## Portée du Projet : Ce sur quoi nous allons travailler

### Backend
**Étape 1 : Authentification**
- Inscription pour étudiants et enseignants  
- Connexion avec email/mot de passe  
- Vérification JWT pour le contrôle d’accès  

**Étape 1 : Autorisation**
- 

**Étapes futures**
...

### Frontend
**Étape 1 : page d'index**
- Page d'index

**Étapes futures**
...




**Étapes futures**
...

---

## Structure des Dossiers

### Architecture 📚 du dossier backend

backend  
│  
├── src/  
│   ├── controllers/     # Gestion de la logique métier (auth, etc.)  
│   ├── middlewares/     # Fonctions intermédiaires (authentification, autorisation)  
│   ├── prisma/          # Client Prisma / connexion à la base de données  
│   ├── routes/          # Définition des routes Express  
│   ├── types/           # Types personnalisés pour TypeScript  
│   └── utils/           # Fonctions utilitaires (hash, JWT, etc.)  
│  
├── tests/               # Tests automatisés pour le backend  

*Préparé par :* 
**Mohamed Massinissa Ziane**


---

### Architecture 📚 du dossier frontend

frontend  
│  
├── node_modules/  
│   └── ...  
│  
├── public/  
│   └── vite.svg  
│  
├── src/                                   # Code source  
│   ├── assets/  
│   │   └── react.svg  
│   │  
│   ├── pages/                              # Organisation des pages .jsx  
│   │   ├── index/                          # Pages pour la route principale  
│   │   ├── student/                        # Pages côté Apprenti  
│   │   │   └── ...  
│   │   └── teacher/                        # Pages côté Enseignant  
│   │       └── ...  
│   │  
│   ├── style/                              # Fichiers CSS  
│   │   └── style.css  
│   │  
│   ├── App.jsx  
│   └── main.jsx  
│  
├── .gitignore  
├── eslint.config.js  
├── index.html  
├── package-lock.json  
├── package.json  
├── README.md                               # Documentation  
└── vite.config.js  

*Préparé par :*  
**Marina Kamel**  
**Mohamed Massinissa Ziane**

=======
---
---

## Notes
- Tout fichier .md qui sert à la documentation évoluera au fur et à mesure du développement  
- Le dossier `test/` contiendra les fichiers `.test.ts` sont des placeholders pour les tests automatisés du backend  
- Postman peut être utilisé pour les tests manuels des API  
---

## TO-DO Sprint 1 :
- Inscription (Sign up)  
- Connexion (Sign in)

## TO-DO Sprint 2 :
- Autorisations => Admin : CRUD *, Teacher : CRUD son contenu, Student : restricted 
- Page d'index => Tendances, Student/Teacher : login/Signup, Commentaires positifs

## TO-DO Sprint 3 :
- Tendances DB/CRUD/PERMISSIONS
- Dashboard Frontend -->