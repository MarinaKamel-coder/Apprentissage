# Définition de Fait (Definition of Done — DoD)

## Objectif

La DoD précise les conditions minimales à satisfaire pour considérer qu'une user story, une tâche technique ou un correctif est « fait » et prêt à être livré en production. Elle garantit la qualité, la traçabilité et la cohérence avec les pratiques Scrum de l'équipe.

## À qui s'applique la DoD

Cette DoD s'applique à toutes les user stories, tâches techniques et correctifs traités par l'équipe de développement avant la fusion (merge) vers la branche principale.

## Checklist obligatoire (avant merge)

Chaque élément suivant doit être respecté ou justifié dans la description de la Pull Request :

- **Code :** Le code est propre, lisible et respecte les conventions de style du projet (lint/format).
- **Revue :** Au moins une revue de code approuvée par un autre développeur (ou deux si la complexité l'exige).
- **Tests :** Les tests unitaires et/ou d'intégration pertinents ont été ajoutés/actualisés et passent localement et en CI.
- **CI verte :** L'intégration continue (build, linter, tests) est passée sans erreurs sur la branche de la PR.
- **Pas de TODO critique :** Aucun commentaire TODO/FIXME bloquant n'est laissé sans plan d'action.
- **Documentation :** La documentation pertinente est mise à jour (README, docs d'API, commentaires publics, changelog si nécessaire).
- **Critères d'acceptation :** Tous les critères d'acceptation de la story (Given/When/Then) sont vérifiés et validés.
- **QA / Test manuel :** Le développeur a effectué un test manuel couvrant le flux principal ; si applicable, un test QA a été réalisé.
- **Design / UX :** Correspondance avec les maquettes validées par le PO/UX; captures d'écran ajoutées si l'UI change.
- **Sécurité :** Aucune fuite de secrets; dépendances sensibles contrôlées; pas de nouvelle vulnérabilité évidente.
- **Accessibilité et internationalisation :** Vérifications de base (ex : labels, navigation clavier) et textes externalisés si nécessaire.
- **Performance :** Pas de régression de performances évidente; benchmarks/mesures ajoutés si impact significatif.
- **Migration / Déploiement :** Scripts de migration inclus si nécessaire; instructions de déploiement et rollback documentées.
- **Localization :** Chaînes de texte externalisées et traduction prise en compte si applicable.

## Critères d'acceptation (format recommandé)

Utilisez le format Given / When / Then pour chaque critère d'acceptation afin de faciliter les tests :

- Given <contexte>
- When <action>
- Then <résultat attendu>

Exemple :

- Given un utilisateur connecté
- When il clique sur « Exporter »
- Then un fichier CSV contenant ses données est téléchargé

## Exceptions et cas particuliers

- Les hotfixes critiques peuvent suivre une DoD simplifiée (expliquer l'écart dans la PR). Toute exception doit être explicitement approuvée par le Tech Lead.

## Rôles et responsabilités

- **Développeur auteur :** s'assurer que la checklist est satisfaite et documenter les choix.
- **Relecteur :** valider qualitativement le code, la sécurité, la conformité aux critères d'acceptation.
- **Product Owner :** valider que la story répond aux besoins métiers et aux maquettes.

## Intégration dans le workflow (pratique)

- Ajouter la checklist DoD dans le template de Pull Request pour faciliter l'application systématique.
- Configurer la CI pour exécuter lint, tests et builds ; interdire les merges si la CI échoue.
- Automatiser les vérifications possibles (lint, tests, analyse de sécurité, coverage) afin de réduire les oublis humains.

### Exemple de section à insérer dans le template de PR (à copier dans `PULL_REQUEST_TEMPLATE.md`)

```
- [ ] Code conforme au lint et format
- [ ] Revue approuvée (au moins 1 approbation) (inscrite le nom des approbateurs)
- [ ] Tests ajoutés/actualisés et passés en CI
- [ ] CI verte (build, linter, tests)
- [ ] Documentation mise à jour si nécessaire
- [ ] Critères d'acceptation vérifiés (Given/When/Then)
- [ ] QA manuelle effectuée
- [ ] Pas de fuite de secrets / dépendances vérifiées
```

## Révision de la DoD

La DoD est un document vivant : l'équipe la réévalue lors des rétrospectives et l'ajuste si nécessaire (nouveaux types de travail, contraintes réglementaires, etc.).

## Annexes / Ressources utiles

- Lien vers le guide de style du projet (si existant)
- Commandes utiles : `npm run test`, `npm run ...` (a confirmer et completer)

---
