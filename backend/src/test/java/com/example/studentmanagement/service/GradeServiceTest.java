package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.GradeRequest;
import com.example.studentmanagement.entity.Grade;
import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.repository.GradeRepository;
import com.example.studentmanagement.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GradeServiceTest {

    @Mock
    private GradeRepository gradeRepository;

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private GradeService gradeService;

    private Student student;
    private Grade grade;
    private GradeRequest request;

    @BeforeEach
    void setUp() {
        student = Student.builder()
                .id(1L)
                .code("ETU-001")
                .firstName("Sara")
                .lastName("Benali")
                .email("sara.benali@example.com")
                .birthDate(LocalDate.of(2007, 5, 14))
                .className("1ère année A")
                .build();

        grade = Grade.builder()
                .id(10L)
                .student(student)
                .subjectName("Mathématiques")
                .value(15.5)
                .examType("Examen")
                .examDate(LocalDate.now().minusDays(1))
                .build();

        request = GradeRequest.builder()
                .studentId(1L)
                .subjectName("  Mathématiques  ")
                .value(15.5)
                .examType("  Examen  ")
                .examDate(LocalDate.now().minusDays(1))
                .build();
    }

    @Test
    void getsAllGrades() {
        when(gradeRepository.findAll()).thenReturn(List.of(grade));

        List<Grade> result = gradeService.getAllGrades();

        assertEquals(List.of(grade), result);
        verify(gradeRepository).findAll();
    }

    @Test
    void getsAnExistingGrade() {
        when(gradeRepository.findById(10L)).thenReturn(Optional.of(grade));

        Grade result = gradeService.getGradeById(10L);

        assertSame(grade, result);
    }

    @Test
    void throwsWhenGradeDoesNotExist() {
        when(gradeRepository.findById(99L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> gradeService.getGradeById(99L)
        );

        assertEquals("Note introuvable avec l’identifiant 99.", exception.getMessage());
    }

    @Test
    void getsGradesForAnExistingStudent() {
        when(studentRepository.existsById(1L)).thenReturn(true);
        when(gradeRepository.findByStudentIdOrderByExamDateDesc(1L))
                .thenReturn(List.of(grade));

        List<Grade> result = gradeService.getGradesByStudentId(1L);

        assertEquals(List.of(grade), result);
        verify(gradeRepository).findByStudentIdOrderByExamDateDesc(1L);
    }

    @Test
    void throwsWhenGettingGradesForMissingStudent() {
        when(studentRepository.existsById(99L)).thenReturn(false);

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> gradeService.getGradesByStudentId(99L)
        );

        assertEquals("Étudiant introuvable avec l’identifiant 99.", exception.getMessage());
        verify(gradeRepository, never()).findByStudentIdOrderByExamDateDesc(any());
    }

    @Test
    void createsAValidGradeAndNormalizesStrings() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(gradeRepository.save(any(Grade.class))).thenAnswer(invocation -> {
            Grade savedGrade = invocation.getArgument(0);
            savedGrade.setId(10L);
            return savedGrade;
        });

        Grade result = gradeService.createGrade(request);

        assertEquals(10L, result.getId());
        assertSame(student, result.getStudent());
        assertEquals("Mathématiques", result.getSubjectName());
        assertEquals(15.5, result.getValue());
        assertEquals("Examen", result.getExamType());
        assertEquals(request.getExamDate(), result.getExamDate());
        verify(gradeRepository).save(result);
    }

    @Test
    void rejectsCreationForMissingStudent() {
        when(studentRepository.findById(1L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> gradeService.createGrade(request)
        );

        assertEquals("Étudiant introuvable avec l’identifiant 1.", exception.getMessage());
        verify(gradeRepository, never()).save(any());
    }

    @Test
    void updatesAnExistingGradeAndCanChangeItsStudent() {
        Student otherStudent = Student.builder().id(2L).code("ETU-002").build();
        request.setStudentId(2L);
        request.setValue(17.0);
        request.setSubjectName("  Informatique  ");

        when(gradeRepository.findById(10L)).thenReturn(Optional.of(grade));
        when(studentRepository.findById(2L)).thenReturn(Optional.of(otherStudent));
        when(gradeRepository.save(grade)).thenReturn(grade);

        Grade result = gradeService.updateGrade(10L, request);

        assertEquals(10L, result.getId());
        assertSame(otherStudent, result.getStudent());
        assertEquals("Informatique", result.getSubjectName());
        assertEquals(17.0, result.getValue());
        verify(gradeRepository).save(grade);
    }

    @Test
    void rejectsUpdateForMissingGrade() {
        when(gradeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> gradeService.updateGrade(99L, request)
        );

        verify(studentRepository, never()).findById(any());
        verify(gradeRepository, never()).save(any());
    }

    @Test
    void rejectsUpdateForMissingNewStudent() {
        when(gradeRepository.findById(10L)).thenReturn(Optional.of(grade));
        when(studentRepository.findById(1L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> gradeService.updateGrade(10L, request)
        );

        assertEquals("Étudiant introuvable avec l’identifiant 1.", exception.getMessage());
        verify(gradeRepository, never()).save(any());
    }

    @Test
    void deletesAnExistingGrade() {
        when(gradeRepository.findById(10L)).thenReturn(Optional.of(grade));

        gradeService.deleteGrade(10L);

        verify(gradeRepository).delete(grade);
    }

    @Test
    void rejectsDeletionForMissingGrade() {
        when(gradeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(
                ResourceNotFoundException.class,
                () -> gradeService.deleteGrade(99L)
        );

        verify(gradeRepository, never()).delete(any());
    }
}
