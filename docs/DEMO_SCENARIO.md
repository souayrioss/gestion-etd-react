# Scénario de démonstration

Durée conseillée : 5 à 7 minutes. Charger au préalable
[`demo-data-large.sql`](demo-data-large.sql), puis démarrer le backend et le
frontend.

## 1. Tableau de bord

Présenter les 100 étudiants, la moyenne générale et la répartition entre admis,
non admis et non évalués. Les indicateurs sont calculés à partir des données
renvoyées par l’API.

## 2. Liste des étudiants

Rechercher `ETU-091`, filtrer sur `2ème année B`, réinitialiser les filtres puis
ouvrir une fiche. Montrer le tableau horizontal sur une largeur réduite.

## 3. Ajout et modification

Ouvrir **Ajouter un étudiant**, soumettre une fois un formulaire incomplet pour
montrer la validation, puis créer l’étudiant. Modifier ensuite sa classe ou son
email et vérifier le message de succès.

## 4. Gestion des notes

Depuis **Notes**, ajouter une note et montrer les matières/types statiques.
Modifier puis supprimer cette note avec la modale de confirmation.

## 5. Fiche étudiant

Ouvrir `ETU-001` pour montrer une moyenne exacte de `10/20` et des notes allant
de 0 à 20. Ouvrir ensuite `ETU-056`, non admis avec `9,75/20`, puis `ETU-091`,
non évalué. Ajouter une note depuis la fiche afin de montrer l’étudiant verrouillé
et le recalcul immédiat.

## 6. Responsive

Réduire la fenêtre à une largeur mobile, ouvrir le menu, naviguer vers le
tableau de bord et montrer que le menu se ferme après la navigation.

## 7. Conclusion technique

Résumer le flux `React → Axios → API REST Spring Boot → MySQL`, les formulaires
contrôlés, React Router et les composants réutilisables.
