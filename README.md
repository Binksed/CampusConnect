# CampusConnect — EPSI Lille B1

Mini-CRM pédagogique pour centraliser les **entreprises partenaires** et leurs **offres de stage**.

> **État du projet :** cadrage et maquettes terminés ; **structure initialisée**. La base SQL, l’API et l’interface fonctionnelle restent à développer. Ce dépôt n’est pas encore une application CRUD exécutable.

## Objectif du MVP

- Consulter les entreprises et les offres de stage.
- Créer et modifier les entreprises ; créer des offres liées à une entreprise.
- Fournir un parcours CRUD fonctionnel (lecture, création, modification, suppression) ; gérer les données invalides.
- Recherche par mot-clé : priorité **Should**, seulement après le MVP.
- Authentification : **Could**, reportable. Export PDF : **Won’t now**.

## Livrables de la séance 1

- [x] [Cahier des charges](docs/Cahier_des_charges_CampusConnect.docx)
- [x] [Wireframe — liste des offres](docs/wireframes/01-liste-offres.svg)
- [x] [Wireframe — formulaire de création](docs/wireframes/02-formulaire-offre.svg)
- [x] Structure de projet, `.gitignore` et README
- [x] Dépôt Git local initialisé avec premier commit
- [ ] Dépôt **GitHub** en ligne et `git push` (à effectuer depuis le compte de l’étudiant)

Les deux maquettes sont également modifiables avec [Draw.io](https://app.diagrams.net/) (`.drawio`). Elles sont volontairement schématiques, pas des designs finaux. La liste et l’état vide sont deux **états alternatifs** de la même page.

## Stack de travail envisagée

| Couche | Technologie |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Backend / API | PHP |
| Base de données | MySQL |
| Outils | VS Code, MAMP, Git, GitHub |

Ces technologies sont des choix de projet, pas une obligation technique du support.

## Organisation actuelle

```text
CampusConnect/
├── index.html             # futur point d’entrée
├── style.css              # à écrire lors de la séance frontend
├── script.js              # à écrire lors de la connexion à l’API
├── api/
│   ├── connexion.php      # configuration connexion MySQL à implémenter
│   ├── entreprises.php    # future API des entreprises
│   └── offres.php         # future API des offres
├── database/              # futurs scripts SQL et jeu de données
├── docs/
│   ├── Cahier_des_charges_CampusConnect.docx
│   ├── wireframes/        # SVG + PNG + Draw.io
│   ├── tableau-des-taches.md
│   ├── journal-de-bord.md
│   └── scenarios-de-tests.md
├── .gitignore
└── README.md
```

## Lancer le projet (à compléter après développement)

**Le projet n’a pas encore de backend ni de base de données.** Avant de le lancer réellement, il faudra :

1. Démarrer Apache et MySQL sous MAMP.
2. Créer la base `campusconnect` et importer le futur script SQL.
3. Configurer localement les paramètres de connexion, sans les committer.
4. Placer ce projet dans un répertoire servi par MAMP et ouvrir l’URL locale correcte.
5. Tester les routes API et la communication frontend/backend.

Les commandes exactes et ports utilisés seront documentés une fois l’environnement configuré.

## Contrat API envisagé (non implémenté)

- `GET /api/entreprises` : lister
- `POST /api/entreprises` : créer
- `PUT /api/entreprises/{id}` : modifier (selon routage retenu)
- `DELETE /api/entreprises/{id}` : supprimer (selon routage retenu)
- Routes analogues pour `/api/offres`.

Le support impose au minimum **GET, POST, PUT/PATCH, DELETE sur une ressource**, mais pas ces URL exactes ni ce stack.

## Tests et suivi

- [Plan de tests prévisionnel](docs/scenarios-de-tests.md)
- [Tableau des tâches](docs/tableau-des-taches.md)
- [Journal de bord](docs/journal-de-bord.md)

## Publication sur GitHub

Le dépôt local est déjà initialisé. Après extraction de cette archive, ouvrir un terminal dans le dossier `CampusConnect` :

```bash
git status
git log --oneline -1
```

### Méthode GitHub web

1. Créer un dépôt vide nommé `CampusConnect` sur <https://github.com/new>.
2. Ne pas initialiser le dépôt distant avec README ou `.gitignore` : ces fichiers existent déjà localement.
3. Depuis le répertoire local :

```bash
git remote add origin https://github.com/TON-PSEUDO/CampusConnect.git
git push -u origin main
```

### Variante avec GitHub CLI (si `gh` installé et authentifié)

```bash
gh auth login
gh repo create CampusConnect --private --source=. --remote=origin --push
```

> Si un `origin` existe déjà, ne pas refaire `git remote add`. La première publication exige l’authentification GitHub et ne peut pas être effectuée à partir d’un simple fichier ZIP.

**Identité Git du commit initial :** attribution provisoire locale (e-mail `local@invalid.example`) car l’e-mail GitHub de l’étudiant n’est pas connu. Avant de pousser, personnaliser si souhaité :

```bash
git config user.name "VOTRE NOM"
git config user.email "VOTRE EMAIL GITHUB"
git commit --amend --reset-author --no-edit
```

## Source pédagogique

Support « Conception et développement d’une solution web », EPSI Lille B1, projet fil rouge CampusConnect (2026), notamment pages 11 à 30, 39, 60, 85 et 110.
