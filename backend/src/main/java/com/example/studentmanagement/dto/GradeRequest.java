package com.example.studentmanagement.dto;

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

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GradeRequest {

    @NotNull(message = "L’étudiant est obligatoire.")
    private Long studentId;

    @NotBlank(message = "La matière est obligatoire.")
    @Size(max = 100, message = "La matière ne doit pas dépasser 100 caractères.")
    private String subjectName;

    @NotNull(message = "La note est obligatoire.")
    @DecimalMin(value = "0.0", message = "La note doit être supérieure ou égale à 0.")
    @DecimalMax(value = "20.0", message = "La note doit être inférieure ou égale à 20.")
    private Double value;

    @NotBlank(message = "Le type d’examen est obligatoire.")
    @Size(max = 50, message = "Le type d’examen ne doit pas dépasser 50 caractères.")
    private String examType;

    @NotNull(message = "La date de l’examen est obligatoire.")
    @PastOrPresent(message = "La date de l’examen ne peut pas être future.")
    private LocalDate examDate;
}
