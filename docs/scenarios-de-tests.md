# Scénarios de tests prévisionnels

**État : non exécutés.** Les résultats devront être remplis après développement.

| ID | Action / contexte | Résultat attendu | Résultat réel | Statut |
| --- | --- | --- | --- | --- |
| T01 | Créer entreprise avec un nom valide | Ajout dans la liste | À vérifier | Non exécuté |
| T02 | Créer entreprise avec nom vide | Refus avec message clair | À vérifier | Non exécuté |
| T03 | Créer offre avec titre, type, statut et entreprise | Offre ajoutée et liée à l’entreprise | À vérifier | Non exécuté |
| T04 | Créer offre sans entreprise | Refus avec message clair | À vérifier | Non exécuté |
| T05 | Modifier une entreprise existante | Modifications persistantes | À vérifier | Non exécuté |
| T06 | Supprimer une entreprise liée à des offres | Refus expliqué ou stratégie explicitée, pas de perte silencieuse | À vérifier | Non exécuté |
| T07 | Consulter la liste des offres vide | Message « Aucune offre disponible » | À vérifier | Non exécuté |
| T08 | Appeler un endpoint avec un identifiant inconnu | 404 avec réponse appropriée | À vérifier | Non exécuté |
| T09 | Lancer depuis un clone propre selon README | Application opérationnelle | À vérifier | Non exécuté |
