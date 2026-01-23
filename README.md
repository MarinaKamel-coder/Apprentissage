# Titre de l'Application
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
- Dashboard Frontend