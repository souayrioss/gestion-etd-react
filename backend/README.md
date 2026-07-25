# Backend — Gestion des étudiants et des notes

API REST Spring Boot 4 pour le CRUD des étudiants et de leurs notes.

## Prérequis et base MySQL

- Java 21 ;
- MySQL 8 ou supérieur ;
- Maven Wrapper fourni (`mvnw` / `mvnw.cmd`).

```sql
CREATE DATABASE IF NOT EXISTS student_management_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Variables acceptées :

```text
DB_URL=jdbc:mysql://localhost:3306/student_management_db
DB_USERNAME=root
DB_PASSWORD=
```

Sans variables, `application.properties` utilise ces valeurs locales et ajoute
les options JDBC nécessaires. `.env.example` ne contient aucun secret. Spring
Boot ne charge pas automatiquement un fichier `.env` : exporter les variables
dans le terminal ou les configurer dans l’IDE.

## Démarrage

```bash
./mvnw spring-boot:run
```

L’API est disponible sur `http://localhost:8080/api`.

## Endpoints étudiants

| Méthode | URL | Réponse |
|---|---|---|
| `GET` | `/api/students` | liste, `200` |
| `GET` | `/api/students/{id}` | étudiant, `200` ou `404` |
| `POST` | `/api/students` | création, `201` |
| `PUT` | `/api/students/{id}` | modification, `200` ou `404` |
| `DELETE` | `/api/students/{id}` | suppression, `204` ou `404` |

Un étudiant contient `code`, `firstName`, `lastName`, `email`, `birthDate` et
`className`. Tous les champs sont obligatoires. Le code est limité à 30
caractères et unique ; l’email est valide, limité à 150 caractères, normalisé en
minuscules et unique ; la naissance doit être strictement passée.

## Endpoints notes

| Méthode | URL | Réponse |
|---|---|---|
| `GET` | `/api/grades` | liste, `200` |
| `GET` | `/api/grades/{id}` | note, `200` ou `404` |
| `GET` | `/api/grades/student/{studentId}` | notes d’un étudiant, `200` ou `404` |
| `POST` | `/api/grades` | création, `201` |
| `PUT` | `/api/grades/{id}` | modification, `200` ou `404` |
| `DELETE` | `/api/grades/{id}` | suppression, `204` ou `404` |

Le payload d’une note contient `studentId`, `subjectName`, `value`, `examType`
et `examDate`. La valeur doit être comprise entre 0 et 20 et la date ne peut pas
être future.

Exemple :

```bash
curl -i -X POST http://localhost:8080/api/grades \
  -H 'Content-Type: application/json' \
  -d '{
    "studentId": 1,
    "subjectName": "Mathématiques",
    "value": 15.5,
    "examType": "Examen",
    "examDate": "2026-06-10"
  }'
```

## Erreurs et transactions

Les erreurs ont un format JSON uniforme sans stack trace :

- `400` : corps illisible ou validation, avec `validationErrors` par champ ;
- `404` : étudiant ou note introuvable ;
- `409` : code/email dupliqué ou conflit d’intégrité ;
- `500` : message générique pour une erreur inattendue.

La suppression d’un étudiant efface d’abord toutes ses notes dans la même
transaction, ce qui évite les données orphelines.

## Tests et build

```bash
./mvnw clean test
./mvnw clean package
```

Le JAR exécutable est généré sous
`target/student-management-0.0.1-SNAPSHOT.jar`.
