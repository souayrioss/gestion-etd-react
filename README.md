# EduTrack — Gestion des étudiants et des notes

## Présentation

EduTrack est une application web scolaire permettant de gérer des étudiants et
leurs notes, puis de consulter leurs moyennes et leurs résultats depuis une
interface responsive.

## Objectif

Ce projet ReactJS met l’accent sur les composants réutilisables, la navigation,
les formulaires contrôlés, la consommation d’une API REST, la gestion des états
d’interface et le responsive design.

## Fonctionnalités

- création, consultation, modification, recherche, filtrage et suppression des étudiants ;
- création, modification, filtrage et suppression des notes ;
- fiche étudiant avec moyenne et résultat (`Admis`, `Non admis` ou `Non évalué`) ;
- tableau de bord calculé à partir des données réelles ;
- confirmations, chargements, erreurs réseau, validations et états vides.

## Technologies

- **Frontend** : React 19, Vite, Tailwind CSS, React Router, Axios et Lucide React ;
- **Backend** : Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA,
  Jakarta Validation, Lombok et MySQL.

## Structure

```text
student-management/
├── backend/       API REST Spring Boot
├── docs/          scénario, résumé technique et données de démonstration
├── frontend/      application React
└── README.md
```

## Prérequis

- Node.js 20 ou supérieur et npm ;
- Java 21, compatible avec Spring Boot 4 ;
- Maven Wrapper, fourni dans `backend/` ;
- MySQL 8 ou supérieur.

Le Node.js global de la machine doit respecter cette version. Le fichier
`frontend/.nvmrc` permet de sélectionner Node 20 avec un gestionnaire tel que
`nvm`.

## Base de données

```sql
CREATE DATABASE IF NOT EXISTS student_management_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Hibernate crée ou met à jour les tables au démarrage. Deux jeux de démonstration
sont disponibles :

- [`docs/demo-data.sql`](docs/demo-data.sql) installe quatre étudiants et huit
  notes ;
- [`docs/demo-data-large.sql`](docs/demo-data-large.sql) réinitialise les tables
  avec 100 étudiants et 800 notes.

Le jeu volumineux est reproductible avec
[`scripts/generate-large-demo-data.py`](scripts/generate-large-demo-data.py).

## Configuration

Le fichier frontend peut être copié pour une configuration locale :

```bash
cp frontend/.env.example frontend/.env
```

Le fichier `backend/.env.example` sert de référence pour les variables à
exporter dans le terminal ou à renseigner dans l’IDE.

| Variable | Valeur locale par défaut | Usage |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/student_management_db` | connexion JDBC |
| `DB_USERNAME` | `root` | utilisateur MySQL |
| `DB_PASSWORD` | vide | mot de passe MySQL |
| `VITE_API_BASE_URL` | `http://localhost:8080/api` | URL de l’API côté React |

Spring Boot ne charge pas automatiquement un fichier `.env`. Exporter les
variables dans le terminal, les fournir via l’IDE ou utiliser les valeurs par
défaut de `application.properties`. Vite charge en revanche `frontend/.env`.

## Démarrage

Backend :

```bash
cd backend
./mvnw spring-boot:run
```

Frontend, dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

## URLs

- Frontend : `http://localhost:5173`
- Backend : `http://localhost:8080`
- API : `http://localhost:8080/api`

## Tests et compilation

Backend :

```bash
cd backend
./mvnw clean test
./mvnw clean package
```

Frontend :

```bash
cd frontend
npm install
npm run lint
npm run build
npm audit
```

## Préparation de la démonstration

- [`docs/DEMO_SCENARIO.md`](docs/DEMO_SCENARIO.md) décrit une présentation courte ;
- [`docs/TECHNICAL_OVERVIEW.md`](docs/TECHNICAL_OVERVIEW.md) résume l’architecture ;
- [`docs/demo-data.sql`](docs/demo-data.sql) installe quatre étudiants et huit
  notes représentatives ;
- [`docs/demo-data-large.sql`](docs/demo-data-large.sql) fournit un jeu de
  démonstration de 100 étudiants et 800 notes.

## Limitation connue

Au 25 juillet 2026, `npm audit` signale deux vulnérabilités hautes préexistantes
dans `react-router` et `react-router-dom` (avis `GHSA-qwww-vcr4-c8h2`, mode RSC).
Le projet n’utilise pas le mode RSC concerné. npm ne propose qu’un
`npm audit fix --force` qui rétrograderait React Router vers `7.11.0` ; cette
correction forcée et potentiellement cassante n’est donc pas appliquée.
