# CampusConnect — Site premium + API PHP/MySQL

**Projet transversal EPSI Lille B1 :** mini-CRM de gestion des entreprises partenaires et de leurs offres de stage.

Cette version inclut une interface web responsive complète, inspirée des deux maquettes retenues, avec navigation, recherche, filtres, formulaires, validations et opérations CRUD.

## 1. Démarrer en 30 secondes (mode démo)

**Aucun MySQL ni PHP n'est nécessaire pour essayer l'interface.**

### Option A — VS Code
1. Ouvrir ce dossier dans VS Code.
2. Ouvrir `index.html` avec l'extension **Live Server** (si elle est installée).
3. Ajouter une entreprise, puis une offre via l'interface.

### Option B — Terminal sur Mac

```bash
cd /chemin/vers/CampusConnect
python3 -m http.server 5500
```

Ouvrir <http://localhost:5500> dans le navigateur. Les données de démonstration sont fictives et sauvegardées dans **le stockage local du navigateur** (`localStorage`). Le bouton « Réinitialiser les données de démo » est dans « À propos ».

> Le mode démo local fonctionne **sans serveur de base de données**, mais **ce n'est pas** l'API/MySQL requise dans le projet EPSI. Il est conçu pour tester visuellement et fonctionnellement le frontend.

## 2. Fonctionnalités

- **Accueil :** chiffres clés, dernières offres et graphique de répartition.
- **Entreprises :** cartes, recherche par nom/ville/secteur, création, détail, modification et suppression.
- **Offres de stage :** liste, recherche, filtres par statut/type, consultation, création, modification et suppression.
- **Formulaires :** nom d'entreprise, titre/type/statut/entreprise obligatoire ; erreurs explicites.
- **Intégrité :** impossible de supprimer une entreprise tant que des offres y sont associées.
- **Responsive :** navigation mobile et tableaux défilants sur petits écrans.
- **À propos :** indications de mode et réinitialisation de la démo.

Aucune authentification ni autorisation par rôles n'est implémentée dans ce prototype. **Ne pas déployer cette API sans authentification et contrôles d'accès.**

## 3. Activer le backend PHP + MySQL (MAMP)

Le dépôt comprend **une vraie API CRUD** pour les entreprises et les offres, ainsi que les scripts SQL.

1. Lancer **MAMP** et démarrer Apache + MySQL.
2. Ouvrir **phpMyAdmin** fourni par MAMP.
3. Importer `database/schema.sql`, puis `database/demo.sql` (dans une base **vide** pour éviter les doublons).
4. Placer ce dossier dans le répertoire servi par Apache (par exemple `Applications/MAMP/htdocs/CampusConnect`, selon ta configuration).
5. Vérifier les paramètres MySQL : valeurs par défaut prévues pour un MAMP courant :
   - Host `127.0.0.1`
   - Port `8889`
   - Database `campusconnect`
   - User `root`
   - Password `root`
6. Si les paramètres diffèrent, configurer `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` dans l'environnement du serveur (voir `api/connexion.php`). **Ne pas mettre de mots de passe personnels dans GitHub.**
7. Ouvrir l'URL de ton projet MAMP avec le paramètre `?backend=api`, par exemple :

   `http://localhost:8888/CampusConnect/?backend=api`

8. Vérifier directement les endpoints :

   `http://localhost:8888/CampusConnect/api/entreprises.php`

   `http://localhost:8888/CampusConnect/api/offres.php`

Attention : les ports MAMP dépendent de la configuration de ta machine. Si l'API indique une erreur, vérifier Apache, MySQL, l'import SQL et les variables de connexion.

## 4. Contrat API

Les fichiers `.php` acceptent un identifiant par `?id=`, sans réécriture d'URL :

| Action | Endpoint | Méthode |
| --- | --- | --- |
| Lister les entreprises | `api/entreprises.php` | GET |
| Lire une entreprise | `api/entreprises.php?id=1` | GET |
| Créer une entreprise | `api/entreprises.php` | POST |
| Modifier une entreprise | `api/entreprises.php?id=1` | PUT ou PATCH |
| Supprimer une entreprise | `api/entreprises.php?id=1` | DELETE |
| Lister les offres | `api/offres.php` | GET |
| Lire une offre | `api/offres.php?id=1` | GET |
| Créer une offre | `api/offres.php` | POST |
| Modifier une offre | `api/offres.php?id=1` | PUT ou PATCH |
| Supprimer une offre | `api/offres.php?id=1` | DELETE |

Le corps des requêtes POST/PUT/PATCH est un objet JSON. Les réponses sont en JSON. En cas d'erreur, la réponse a la forme `{"error":"..."}` avec un statut HTTP approprié (400, 404, 405, 409, 422 ou 500).

Exemple de création d'une offre :

```json
{
  "titre": "Stage QA",
  "type": "Stage",
  "statut": "ouverte",
  "description": "Tester l'application",
  "entreprise_id": 1
}
```

## 5. Mettre ces fichiers dans TON dépôt GitHub

Tu as déjà un projet local `CampusConnect` et le dépôt distant <https://github.com/Binksed/CampusConnect>.

**Important :** cette archive est **sans `.git`**, pour éviter d'écraser l'historique de ton dépôt local.

1. Décompresser le ZIP téléchargé.
2. Copier son contenu dans ton dossier `CampusConnect` **déjà ouvert dans VS Code**, en remplaçant les fichiers `index.html`, `style.css`, `script.js`, `README.md` et `api/...` et en ajoutant `database/...`, `assets/...`.
3. Garder absolument le dossier caché **`.git`** de ton projet existant (ne pas le supprimer).
4. Dans le terminal VS Code :

```bash
git status
git add .
git commit -m "feat: interface CampusConnect premium et API CRUD"
git push origin main
```

Si GitHub n'est pas encore authentifié, terminer la connexion avec `gh auth login` avant le `git push`. **L'archive elle-même n'effectue aucune publication GitHub.**

## 6. Arborescence

```text
CampusConnect/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── favicon.svg
├── api/
│   ├── connexion.php
│   ├── entreprises.php
│   └── offres.php
├── database/
│   ├── schema.sql
│   └── demo.sql
├── docs/
│   ├── Cahier_des_charges_CampusConnect.docx
│   ├── wireframes/
│   ├── journal-de-bord.md
│   ├── scenarios-de-tests.md
│   └── tableau-des-taches.md
├── .gitignore
└── README.md
```

## 7. Tests effectués / limites

- Vérification syntaxique JS avec `node --check`.
- Vérification syntaxique PHP avec `php -l`.
- Tests automatisés dans Chromium (frontend avec stockage local simulé) : affichage, recherche, validation, création/modification/suppression d'offres, création/suppression d'entreprises, navigation mobile.
- **Non vérifié ici :** connexions réelles à un serveur MySQL/MAMP, API en exécution PHP et intégration de bout en bout avec ta configuration Mac. Ces points devront être validés localement.

**Source pédagogique :** Support EPSI Lille B1 « Conception et développement d'une solution web » (CampusConnect), notamment les exigences du MVP, les règles métier, le CRUD et les livrables.