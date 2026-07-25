package com.example.studentmanagement.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "students")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le code étudiant est obligatoire.")
    @Size(max = 30, message = "Le code étudiant ne doit pas dépasser 30 caractères.")
    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @NotBlank(message = "Le prénom est obligatoire.")
    @Size(max = 100, message = "Le prénom ne doit pas dépasser 100 caractères.")
    @Column(nullable = false, length = 100)
    private String firstName;

    @NotBlank(message = "Le nom est obligatoire.")
    @Size(max = 100, message = "Le nom ne doit pas dépasser 100 caractères.")
    @Column(nullable = false, length = 100)
    private String lastName;

    @NotBlank(message = "L’adresse email est obligatoire.")
    @Email(message = "L’adresse email doit être valide.")
    @Size(max = 150, message = "L’adresse email ne doit pas dépasser 150 caractères.")
    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @NotNull(message = "La date de naissance est obligatoire.")
    @Past(message = "La date de naissance doit être antérieure à aujourd’hui.")
    @Column(nullable = false)
    private LocalDate birthDate;

    @NotBlank(message = "La classe est obligatoire.")
    @Size(max = 100, message = "La classe ne doit pas dépasser 100 caractères.")
    @Column(nullable = false, length = 100)
    private String className;
}
