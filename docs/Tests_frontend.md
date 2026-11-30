# Tests du frontend — 30 novembre 2026

Exécutés avec Chromium (HTML/CSS/JavaScript chargés localement dans une page d'essai, `localStorage` simulé pour le test).

| Test | Résultat |
|---|---|
| Tableau de bord et statistiques initiales | Réussi (5 entreprises, 7 offres) |
| Affichage de la liste des offres | Réussi |
| Recherche « Python » | Réussi (1 résultat) |
| Validation du formulaire sans titre | Réussi (message de champ obligatoire) |
| Création d'une offre de stage | Réussi |
| Modification de l'offre créée | Réussi |
| Suppression de l'offre créée | Réussi |
| Création d'une entreprise | Réussi |
| Recherche d'entreprise | Réussi |
| Suppression d'une entreprise sans offres | Réussi |
| Navigation mobile et absence de débordement horizontal de la page | Réussi |
| Erreurs JavaScript non interceptées | Aucune observée |

À vérifier sur la machine de l'étudiant : connexion MySQL réelle, import du schéma, requêtes API PHP via MAMP, compatibilité navigateur final, test d'accessibilité clavier complet.
