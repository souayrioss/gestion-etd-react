-- Jeu de démonstration manuel pour MySQL 8+.
-- Il remplace uniquement les quatre identités de démonstration ci-dessous.
-- Exécution depuis la racine :
-- mysql -u root -p student_management_db < docs/demo-data.sql

START TRANSACTION;

DELETE grades
FROM grades
INNER JOIN students ON students.id = grades.student_id
WHERE students.code IN ('ETU-001', 'ETU-002', 'ETU-003', 'ETU-004')
   OR students.email IN (
       'sara.benali@example.com',
       'youssef.alaoui@example.com',
       'lina.idrissi@example.com',
       'adam.amrani@example.com'
   );

DELETE FROM students
WHERE code IN ('ETU-001', 'ETU-002', 'ETU-003', 'ETU-004')
   OR email IN (
       'sara.benali@example.com',
       'youssef.alaoui@example.com',
       'lina.idrissi@example.com',
       'adam.amrani@example.com'
   );

INSERT INTO students
    (code, first_name, last_name, email, birth_date, class_name)
VALUES
    ('ETU-001', 'Sara', 'Benali', 'sara.benali@example.com', '2007-05-14', '1ère année A'),
    ('ETU-002', 'Youssef', 'Alaoui', 'youssef.alaoui@example.com', '2006-11-08', '2ème année B'),
    ('ETU-003', 'Lina', 'Idrissi', 'lina.idrissi@example.com', '2007-02-21', '1ère année B'),
    ('ETU-004', 'Adam', 'Amrani', 'adam.amrani@example.com', '2006-09-12', '2ème année A');

SET @sara_id = (SELECT id FROM students WHERE code = 'ETU-001');
SET @youssef_id = (SELECT id FROM students WHERE code = 'ETU-002');
SET @lina_id = (SELECT id FROM students WHERE code = 'ETU-003');

INSERT INTO grades
    (student_id, subject_name, value, exam_type, exam_date)
VALUES
    (@sara_id, 'Mathématiques', 15, 'Examen', '2026-06-10'),
    (@sara_id, 'Français', 12, 'Contrôle', '2026-06-12'),
    (@sara_id, 'Informatique', 14, 'Projet', '2026-06-15'),
    (@youssef_id, 'Mathématiques', 8, 'Examen', '2026-06-10'),
    (@youssef_id, 'Français', 9, 'Contrôle', '2026-06-12'),
    (@youssef_id, 'Anglais', 7, 'Examen', '2026-06-14'),
    (@lina_id, 'Mathématiques', 10, 'Examen', '2026-06-10'),
    (@lina_id, 'Informatique', 10, 'Projet', '2026-06-15');

COMMIT;
