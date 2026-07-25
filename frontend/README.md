# Frontend — EduTrack

Interface React de gestion des étudiants et des notes.

## Technologies

React 19, Vite, Tailwind CSS, React Router, Axios et Lucide React. Node.js 20 ou
supérieur est requis ; `nvm use` lit la version recommandée dans `.nvmrc`.

## Routes

| Route | Page |
|---|---|
| `/` | redirection vers `/dashboard` |
| `/dashboard` | statistiques et derniers étudiants |
| `/students` | recherche, filtre et gestion des étudiants |
| `/students/add` | ajout d’un étudiant |
| `/students/:id` | fiche, notes, moyenne et résultat |
| `/students/:id/edit` | modification d’un étudiant |
| `/grades` | gestion et filtrage des notes |
| autre route | page 404 |

## Organisation

- `src/api` : client Axios et ressources REST ;
- `src/components` : composants communs, layout, étudiants, notes et dashboard ;
- `src/constants` : classes, matières et types d’examen statiques ;
- `src/pages` : pages associées aux routes ;
- `src/utils` : validation, formatage et calculs.

Les formulaires `StudentForm` et `GradeForm` sont contrôlés. `GradeModal`,
`ConfirmModal`, `AlertMessage`, `LoadingSpinner` et les tableaux sont partagés
entre les pages qui en ont besoin.

## Configuration

```bash
cp .env.example .env
```

```text
VITE_API_BASE_URL=http://localhost:8080/api
```

Sans fichier `.env`, cette URL locale est aussi utilisée par défaut.

## Commandes

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
npm audit
```

Le serveur de développement est disponible sur `http://localhost:5173`.

## Limitation npm connue

Au 25 juillet 2026, l’audit signale deux avis hauts préexistants concernant
`react-router` et `react-router-dom` (`GHSA-qwww-vcr4-c8h2`, mode RSC). npm ne
propose qu’une correction forcée rétrogradant React Router. Le projet n’utilise
pas le mode RSC et aucune rétrogradation forcée n’est appliquée.
