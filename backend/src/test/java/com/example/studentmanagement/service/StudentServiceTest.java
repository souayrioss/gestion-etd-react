package com.example.studentmanagement.service;

import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.DuplicateResourceException;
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
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private GradeRepository gradeRepository;

    @InjectMocks
    private StudentService studentService;

    private Student student;

    @BeforeEach
    void setUp() {
        student = validStudent();
    }

    @Test
    void createsAValidStudent() {
        student.setId(99L);
        when(studentRepository.save(any(Student.class))).thenAnswer(invocation -> {
            Student savedStudent = invocation.getArgument(0);
            savedStudent.setId(1L);
            return savedStudent;
        });

        Student createdStudent = studentService.createStudent(student);

        assertEquals(1L, createdStudent.getId());
        assertEquals("sara.benali@example.com", createdStudent.getEmail());
        verify(studentRepository).existsByCode("ETU-001");
        verify(studentRepository).existsByEmail("sara.benali@example.com");
        verify(studentRepository).save(student);
    }

    @Test
    void rejectsADuplicateCode() {
        when(studentRepository.existsByCode("ETU-001")).thenReturn(true);

        DuplicateResourceException exception = assertThrows(
                DuplicateResourceException.class,
                () -> studentService.createStudent(student)
        );

        assertEquals("Un étudiant avec le code ETU-001 existe déjà.", exception.getMessage());
        verify(studentRepository, never()).save(any());
    }

    @Test
    void rejectsADuplicateEmail() {
        when(studentRepository.existsByEmail("sara.benali@example.com")).thenReturn(true);

        DuplicateResourceException exception = assertThrows(
                DuplicateResourceException.class,
                () -> studentService.createStudent(student)
        );

        assertEquals(
                "Un étudiant avec l’adresse email sara.benali@example.com existe déjà.",
                exception.getMessage()
        );
        verify(studentRepository, never()).save(any());
    }

    @Test
    void getsAnExistingStudent() {
        student.setId(1L);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));

        Student result = studentService.getStudentById(1L);

        assertSame(student, result);
    }

    @Test
    void throwsWhenStudentDoesNotExist() {
        when(studentRepository.findById(12L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> studentService.getStudentById(12L)
        );

        assertEquals("Étudiant introuvable avec l’identifiant 12.", exception.getMessage());
    }

    @Test
    void updatesAnExistingStudent() {
        Student existingStudent = validStudent();
        existingStudent.setId(1L);
        Student changes = validStudent();
        changes.setId(88L);
        changes.setFirstName("  Salma  ");
        changes.setClassName("  1ère année B  ");

        when(studentRepository.findById(1L)).thenReturn(Optional.of(existingStudent));
        when(studentRepository.save(existingStudent)).thenReturn(existingStudent);

        Student result = studentService.updateStudent(1L, changes);

        assertEquals(1L, result.getId());
        assertEquals("Salma", result.getFirstName());
        assertEquals("1ère année B", result.getClassName());
        verify(studentRepository).existsByCodeAndIdNot("ETU-001", 1L);
        verify(studentRepository).existsByEmailAndIdNot("sara.benali@example.com", 1L);
        verify(studentRepository).save(existingStudent);
    }

    @Test
    void deletesAnExistingStudent() {
        student.setId(1L);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));

        studentService.deleteStudent(1L);

        verify(gradeRepository).deleteByStudentId(1L);
        verify(studentRepository).delete(student);
    }

    @Test
    void deletesAssociatedGradesBeforeDeletingTheStudent() {
        student.setId(1L);
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));

        studentService.deleteStudent(1L);

        var deletionOrder = inOrder(gradeRepository, studentRepository);
        deletionOrder.verify(gradeRepository).deleteByStudentId(1L);
        deletionOrder.verify(studentRepository).delete(student);
    }

    private Student validStudent() {
        return Student.builder()
                .code("ETU-001")
                .firstName("Sara")
                .lastName("Benali")
                .email("SARA.BENALI@example.com")
                .birthDate(LocalDate.of(2007, 5, 14))
                .className("1ère année A")
                .build();
    }
}
