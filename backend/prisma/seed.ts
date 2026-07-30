import prisma from "../src/prisma/client";
import { hashPassword } from "../src/utils/passwords";

// Image placeholder déterministe (même image à chaque reseed pour un même titre)
function imageFor(seed: string): string {
  const slug = seed.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `https://picsum.photos/seed/${slug}/600/400`;
}

async function main() {
  console.log("Seeding...");

  // On ne touche jamais à la table User dans son ensemble (comptes réels),
  // mais on nettoie tout le contenu pour pouvoir relancer le script sans dupliquer.
  await prisma.reponse.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.inscription.deleteMany();
  await prisma.lecon.deleteMany();
  await prisma.cours.deleteMany();
  await prisma.formation.deleteMany();
  await prisma.categorie.deleteMany();

  const demoPassword = await hashPassword("Password123!");

  // --- Catégories ---
  const [devWeb, dataScience, design, business] = await Promise.all(
    ["Développement Web", "Data Science", "Design", "Business"].map((name) =>
      prisma.categorie.create({ data: { name } })
    )
  );

  // --- Enseignants ---
  // Le premier compte "enseignant" existant (ex: celui utilisé pour tester
  // l'inscription depuis le front) devient aussi propriétaire de contenu de démo.
  const existingTeacher = await prisma.user.findFirst({ where: { role: "enseignant" } });

  const demoTeachers = await Promise.all(
    [
      { email: "prof.dupont@apprentissage.demo", firstName: "Claire", lastName: "Dupont" },
      { email: "prof.martin@apprentissage.demo", firstName: "Julien", lastName: "Martin" },
    ].map((t) =>
      prisma.user.upsert({
        where: { email: t.email },
        update: {},
        create: { ...t, password: demoPassword, role: "enseignant" },
      })
    )
  );

  const teacher1 = existingTeacher ?? demoTeachers[0];
  const teacher2 = demoTeachers[1];

  // --- Étudiants ---
  const students = await Promise.all(
    [
      { email: "etudiant.leroy@apprentissage.demo", firstName: "Sophie", lastName: "Leroy" },
      { email: "etudiant.bernard@apprentissage.demo", firstName: "Lucas", lastName: "Bernard" },
      { email: "etudiant.simon@apprentissage.demo", firstName: "Emma", lastName: "Simon" },
    ].map((s) =>
      prisma.user.upsert({
        where: { email: s.email },
        update: {},
        create: { ...s, password: demoPassword, role: "etudiant" },
      })
    )
  );

  // --- Formations ---
  const formationFullStack = await prisma.formation.create({
    data: {
      title: "Développeur Web Full-Stack",
      description: "Maîtrisez le développement web de A à Z, du frontend au backend.",
      teacherId: teacher1.id,
      ImageUrl: imageFor("Développeur Web Full-Stack"),
      inheritedCategories: { connect: [{ id: devWeb.id }] },
    },
  });

  const formationData = await prisma.formation.create({
    data: {
      title: "Introduction à la Data Science",
      description: "Analysez et visualisez des données avec Python et les librairies clés.",
      teacherId: teacher2.id,
      ImageUrl: imageFor("Introduction à la Data Science"),
      inheritedCategories: { connect: [{ id: dataScience.id }] },
    },
  });

  const formationDesign = await prisma.formation.create({
    data: {
      title: "UI/UX Design pour développeurs",
      description: "Les fondamentaux du design d'interface pour créer des produits soignés.",
      teacherId: teacher1.id,
      ImageUrl: imageFor("UI/UX Design pour développeurs"),
      inheritedCategories: { connect: [{ id: design.id }] },
    },
  });

  // --- Cours ---
  const coursHTML = await prisma.cours.create({
    data: {
      title: "HTML & CSS Fondamentaux",
      description: "Structurez et stylisez vos premières pages web.",
      teacherId: teacher1.id,
      formationId: formationFullStack.id,
      categorieId: devWeb.id,
      ImageUrl: imageFor("HTML CSS Fondamentaux"),
    },
  });

  const coursJS = await prisma.cours.create({
    data: {
      title: "JavaScript Moderne",
      description: "Les bases du langage et de la programmation asynchrone.",
      teacherId: teacher1.id,
      formationId: formationFullStack.id,
      categorieId: devWeb.id,
      ImageUrl: imageFor("JavaScript Moderne"),
    },
  });

  const coursPython = await prisma.cours.create({
    data: {
      title: "Python pour la Data Science",
      description: "Manipulez des données avec pandas et numpy.",
      teacherId: teacher2.id,
      formationId: formationData.id,
      categorieId: dataScience.id,
      ImageUrl: imageFor("Python pour la Data Science"),
    },
  });

  const coursDesignSystem = await prisma.cours.create({
    data: {
      title: "Créer un Design System",
      description: "Composants, tokens et cohérence visuelle.",
      teacherId: teacher1.id,
      formationId: formationDesign.id,
      categorieId: design.id,
      ImageUrl: imageFor("Créer un Design System"),
    },
  });

  const coursBusinessStandalone = await prisma.cours.create({
    data: {
      title: "Les bases de l'entrepreneuriat",
      description: "Cours indépendant, non rattaché à une formation.",
      teacherId: teacher2.id,
      ImageUrl: imageFor("Les bases de l'entrepreneuriat"),
      categorieId: business.id,
    },
  });

  // --- Leçons ---
  await prisma.lecon.create({
    data: {
      title: "Structurer une page avec HTML",
      description: "Balises sémantiques et bonnes pratiques.",
      body: "Dans cette leçon, on découvre les balises HTML sémantiques (header, main, section, footer) et comment structurer un document lisible et accessible.",
      teacherId: teacher1.id,
      coursId: coursHTML.id,
    },
  });

  const leconCSS = await prisma.lecon.create({
    data: {
      title: "Mise en forme avec CSS",
      description: "Sélecteurs, boîte de modèle (box model) et Flexbox.",
      body: "On explore le box model, les sélecteurs CSS et comment aligner des éléments avec Flexbox.",
      teacherId: teacher1.id,
      coursId: coursHTML.id,
    },
  });

  await prisma.lecon.create({
    data: {
      title: "Variables et fonctions",
      description: "Les bases du langage JavaScript.",
      body: "Déclaration de variables (let/const), fonctions fléchées, et portée (scope) en JavaScript.",
      teacherId: teacher1.id,
      coursId: coursJS.id,
    },
  });

  await prisma.lecon.create({
    data: {
      title: "Async/await et Promises",
      description: "Gérer l'asynchronisme proprement.",
      body: "Comment utiliser les Promises et la syntaxe async/await pour gérer des opérations asynchrones.",
      teacherId: teacher1.id,
      coursId: coursJS.id,
    },
  });

  await prisma.lecon.create({
    data: {
      title: "Introduction à pandas",
      description: "Charger et explorer un DataFrame.",
      body: "Premiers pas avec pandas: lecture de CSV, exploration et nettoyage de données.",
      teacherId: teacher2.id,
      coursId: coursPython.id,
    },
  });

  await prisma.lecon.create({
    data: {
      title: "Tokens et composants réutilisables",
      description: "Construire un système cohérent.",
      body: "Définir des tokens de couleur, typographie et espacement pour un design system cohérent.",
      teacherId: teacher1.id,
      coursId: coursDesignSystem.id,
    },
  });

  // --- Quiz (rattaché à la leçon CSS) ---
  const quizCSS = await prisma.quiz.create({
    data: {
      title: "Quiz : Mise en forme CSS",
      description: "Vérifiez vos connaissances sur le box model et Flexbox.",
      teacherId: teacher1.id,
    },
  });

  await prisma.lecon.update({
    where: { id: leconCSS.id },
    data: { quizId: quizCSS.id },
  });

  const q1 = await prisma.question.create({
    data: { text: "Que représente le 'box model' en CSS ?", quizId: quizCSS.id },
  });
  await prisma.reponse.createMany({
    data: [
      { text: "La manière dont le contenu, le padding, la bordure et la marge sont calculés", bonneReponse: true, questionID: q1.id },
      { text: "Un type de mise en page en grille uniquement", bonneReponse: false, questionID: q1.id },
      { text: "Une propriété de couleur", bonneReponse: false, questionID: q1.id },
    ],
  });

  const q2 = await prisma.question.create({
    data: { text: "Quelle propriété active Flexbox sur un conteneur ?", quizId: quizCSS.id },
  });
  await prisma.reponse.createMany({
    data: [
      { text: "display: flex;", bonneReponse: true, questionID: q2.id },
      { text: "position: flex;", bonneReponse: false, questionID: q2.id },
      { text: "float: flex;", bonneReponse: false, questionID: q2.id },
    ],
  });

  // --- Inscriptions ---
  await prisma.inscription.create({
    data: { userId: students[0].id, formationId: formationFullStack.id },
  });
  await prisma.inscription.create({
    data: { userId: students[0].id, coursId: coursPython.id },
  });
  await prisma.inscription.create({
    data: { userId: students[1].id, formationId: formationData.id },
  });
  await prisma.inscription.create({
    data: { userId: students[2].id, formationId: formationDesign.id },
  });
  await prisma.inscription.create({
    data: { userId: students[2].id, coursId: coursBusinessStandalone.id },
  });

  console.log("Seed terminé.");
  console.log(`- ${demoTeachers.length} enseignant(s) de démo (+ compte existant réutilisé: ${existingTeacher?.email ?? "aucun"})`);
  console.log(`- ${students.length} étudiant(s) de démo (mot de passe: Password123!)`);
  console.log("- 3 formations, 5 cours, 6 leçons, 1 quiz (2 questions), 5 inscriptions");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
