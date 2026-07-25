#!/usr/bin/env python3
"""Génère un jeu de démonstration volumineux et déterministe pour EduTrack."""

from __future__ import annotations

import random
import unicodedata
from datetime import date, timedelta
from pathlib import Path


SEED = 20260725
PROJECT_ROOT = Path(__file__).resolve().parents[1]
OUTPUT_FILE = PROJECT_ROOT / "docs" / "demo-data-large.sql"

CLASSES = (
    "1ère année A",
    "1ère année B",
    "2ème année A",
    "2ème année B",
)
SUBJECTS = ("Mathématiques", "Français", "Anglais", "Informatique")
EXAM_TYPES = ("Contrôle", "Examen", "Projet")

FIRST_NAMES = (
    "Sara",
    "Youssef",
    "Imane",
    "Mehdi",
    "Salma",
    "Anas",
    "Nour",
    "Omar",
    "Aya",
    "Hamza",
    "Lina",
    "Amine",
    "Meryem",
    "Zakaria",
    "Hiba",
    "Rayan",
    "Chaimae",
    "Ilyas",
    "Ghita",
    "Adam",
)
LAST_NAMES = (
    "Benali",
    "El Amrani",
    "Aït Lahcen",
    "Berrada",
    "Tazi",
    "Alaoui",
    "Chraïbi",
    "Idrissi",
    "Bennani",
    "Mansouri",
    "Lahlou",
    "Naciri",
    "Fassi",
    "Ouazzani",
    "Lamrani",
    "Saidi",
    "Kabbaj",
    "Belhaj",
    "Raji",
    "Zerouali",
)

EXAM_START = date(2025, 9, 15)
EXAM_END = date(2026, 7, 20)


def sql_text(value: str) -> str:
    return "'" + value.replace("\\", "\\\\").replace("'", "''") + "'"


def email_slug(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = "".join(char for char in normalized if not unicodedata.combining(char))
    return "".join(char.lower() if char.isalnum() else "." for char in ascii_value).strip(".")


def grade_count(student_id: int) -> int:
    if student_id <= 10:
        return 4
    if student_id <= 50:
        return 9
    if student_id <= 90:
        return 10
    return 0


def target_average(student_id: int) -> float:
    special_targets = {
        1: 10.00,
        2: 10.25,
        3: 16.00,
        4: 12.50,
        5: 14.00,
        6: 14.00,
        56: 9.75,
        57: 9.99,
        58: 7.80,
    }
    if student_id in special_targets:
        return special_targets[student_id]
    if student_id <= 55:
        return 10.50 + ((student_id * 7) % 27) * 0.25
    return 5.50 + ((student_id * 5) % 17) * 0.25


def grade_values(student_id: int, count: int) -> list[float]:
    if count == 0:
        return []

    special_profiles = {
        1: [0.00, 20.00, 10.00, 10.00],
        2: [0.00, 20.00, 10.00, 11.00],
        3: [20.00, 20.00, 12.00, 12.00],
        4: [0.00, 20.00, 15.00, 15.00],
        5: [0.00, 20.00, 18.00, 18.00],
        6: [12.50, 14.75, 13.25, 15.50],
        56: [9.75] * 10,
        57: [9.99] * 10,
        58: [0.00, 7.25, 8.50, 9.25, 10.00, 8.00, 7.50, 9.00, 8.75, 9.75],
    }
    if student_id in special_profiles:
        profile = special_profiles[student_id]
        assert len(profile) == count
        return profile

    target = target_average(student_id)
    offsets = (-1.25, 0.75, -0.50, 1.25, -0.75, 0.25, 1.00, -1.00, 0.50)
    values = [round(target + offsets[index % len(offsets)], 2) for index in range(count - 1)]
    last_value = round(target * count - sum(values), 2)
    values.append(last_value)

    assert all(0.0 <= value <= 20.0 for value in values)
    assert abs(sum(values) / count - target) < 1e-9
    return values


def build_students(rng: random.Random) -> list[tuple[object, ...]]:
    students: list[tuple[object, ...]] = []
    for student_id in range(1, 101):
        first_name = FIRST_NAMES[(student_id - 1) % len(FIRST_NAMES)]
        last_name = LAST_NAMES[
            ((student_id - 1) * 7 + (student_id - 1) // len(FIRST_NAMES)) % len(LAST_NAMES)
        ]
        class_name = CLASSES[(student_id - 1) // 25]

        if student_id <= 50:
            birth_year = 2007 + (student_id % 2)
        else:
            birth_year = 2006 + (student_id % 2)
        birth_month = rng.randint(1, 12)
        birth_day = rng.randint(1, 28)
        birth_date = date(birth_year, birth_month, birth_day)

        email = (
            f"{email_slug(first_name)}.{email_slug(last_name)}"
            f"{student_id:03d}@edutrack.ma"
        )
        students.append(
            (
                student_id,
                f"ETU-{student_id:03d}",
                first_name,
                last_name,
                email,
                birth_date.isoformat(),
                class_name,
            )
        )
    return students


def build_grades(rng: random.Random) -> list[tuple[object, ...]]:
    grades: list[tuple[object, ...]] = []
    grade_id = 1
    date_range_days = (EXAM_END - EXAM_START).days

    for student_id in range(1, 101):
        count = grade_count(student_id)
        values = grade_values(student_id, count)
        exam_dates = sorted(
            EXAM_START + timedelta(days=rng.randint(0, date_range_days))
            for _ in range(count)
        )

        for index, value in enumerate(values):
            grades.append(
                (
                    grade_id,
                    SUBJECTS[(student_id + index - 1) % len(SUBJECTS)],
                    EXAM_TYPES[(student_id * 2 + index) % len(EXAM_TYPES)],
                    f"{value:.2f}",
                    exam_dates[index].isoformat(),
                    student_id,
                )
            )
            grade_id += 1

    assert len(grades) == 800
    return grades


def format_insert(table: str, columns: str, rows: list[tuple[object, ...]]) -> str:
    formatted_rows = []
    for row in rows:
        formatted_values = []
        for value in row:
            if isinstance(value, str) and not value.replace(".", "", 1).isdigit():
                formatted_values.append(sql_text(value))
            else:
                formatted_values.append(str(value))
        formatted_rows.append("  (" + ", ".join(formatted_values) + ")")
    return f"INSERT INTO {table} ({columns}) VALUES\n" + ",\n".join(formatted_rows) + ";\n"


def main() -> None:
    rng = random.Random(SEED)
    students = build_students(rng)
    grades = build_grades(rng)

    student_insert = format_insert(
        "students",
        "id, code, first_name, last_name, email, birth_date, class_name",
        students,
    )

    grade_chunks = []
    for start in range(0, len(grades), 200):
        grade_chunks.append(
            format_insert(
                "grades",
                "id, subject_name, exam_type, value, exam_date, student_id",
                grades[start : start + 200],
            )
        )

    sql = f"""-- EduTrack : grand jeu de données de démonstration déterministe
-- Généré par scripts/generate-large-demo-data.py avec la graine {SEED}.
-- 100 étudiants, 800 notes, 55 admis, 35 ajournés, 10 non évalués.
-- Réexécutable : les deux tables sont vidées avant l'insertion.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE grades;
TRUNCATE TABLE students;
SET FOREIGN_KEY_CHECKS = 1;

{student_insert}
{chr(10).join(grade_chunks)}
"""
    OUTPUT_FILE.write_text(sql, encoding="utf-8")
    print(f"{OUTPUT_FILE}: {len(students)} étudiants et {len(grades)} notes générés.")


if __name__ == "__main__":
    main()
