# Résumé technique

## Architecture

```text
React + React Router
        │
      Axios
        │
API REST Spring Boot
        │
 Spring Data JPA
        │
      MySQL
```

Le frontend gère l’affichage, les formulaires contrôlés, la navigation, les
filtres et les états de chargement/erreur. Le backend porte la validation
serveur, l’unicité des étudiants, les transactions et la persistance.

## Concepts React utilisés

- `useState` pour les formulaires, modales, filtres et états d’interface ;
- `useEffect` pour charger les données ;
- `useMemo` pour les listes filtrées et les statistiques ;
- `useCallback` pour stabiliser les fonctions de chargement ;
- props et composants réutilisables ;
- rendu conditionnel pour chargement, erreur et état vide ;
- React Router pour les routes et paramètres ;
- Axios pour les appels HTTP.

## Modèle

```text
Student 1 ─── N Grade
```

Une note référence obligatoirement un étudiant. La suppression d’un étudiant
supprime ses notes dans la même transaction.

## Règles principales

```text
Aucune note  → Non évalué
Moyenne ≥ 10 → Admis
Moyenne < 10 → Non admis
```

La moyenne générale du dashboard est la moyenne des moyennes individuelles des
seuls étudiants évalués. Les classes, matières et types d’examen restent des
constantes frontend.
