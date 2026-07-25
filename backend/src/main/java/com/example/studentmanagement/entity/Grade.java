package com.example.studentmanagement.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "grades")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Grade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "L’étudiant est obligatoire.")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @NotBlank(message = "La matière est obligatoire.")
    @Size(max = 100, message = "La matière ne doit pas dépasser 100 caractères.")
    @Column(name = "subject_name", nullable = false, length = 100)
    private String subjectName;

    @NotNull(message = "La note est obligatoire.")
    @DecimalMin(value = "0.0", message = "La note doit être supérieure ou égale à 0.")
    @DecimalMax(value = "20.0", message = "La note doit être inférieure ou égale à 20.")
    @Column(nullable = false)
    private Double value;

    @NotBlank(message = "Le type d’examen est obligatoire.")
    @Size(max = 50, message = "Le type d’examen ne doit pas dépasser 50 caractères.")
    @Column(name = "exam_type", nullable = false, length = 50)
    private String examType;

    @NotNull(message = "La date de l’examen est obligatoire.")
    @PastOrPresent(message = "La date de l’examen ne peut pas être future.")
    @Column(name = "exam_date", nullable = false)
    private LocalDate examDate;
}
