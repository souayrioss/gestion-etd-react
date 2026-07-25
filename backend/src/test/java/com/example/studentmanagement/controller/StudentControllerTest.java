package com.example.studentmanagement.controller;

import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.DuplicateResourceException;
import com.example.studentmanagement.exception.GlobalExceptionHandler;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.service.StudentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class StudentControllerTest {

    private static final String VALID_JSON = """
            {
              "code": "ETU-001",
              "firstName": "Sara",
              "lastName": "Benali",
              "email": "sara.benali@example.com",
              "birthDate": "2007-05-14",
              "className": "1ère année A"
            }
            """;

    @Mock
    private StudentService studentService;

    private MockMvc mockMvc;
    private Student student;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new StudentController(studentService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        student = Student.builder()
                .id(1L)
                .code("ETU-001")
                .firstName("Sara")
                .lastName("Benali")
                .email("sara.benali@example.com")
                .birthDate(LocalDate.of(2007, 5, 14))
                .className("1ère année A")
                .build();
    }

    @Test
    void getsAllStudents() throws Exception {
        when(studentService.getAllStudents()).thenReturn(List.of(student));

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].code").value("ETU-001"));
    }

    @Test
    void getsOneStudent() throws Exception {
        when(studentService.getStudentById(1L)).thenReturn(student);

        mockMvc.perform(get("/api/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Sara"));
    }

    @Test
    void createsAValidStudent() throws Exception {
        when(studentService.createStudent(any(Student.class))).thenReturn(student);

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_JSON))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/students/1"))
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void rejectsAnInvalidStudent() throws Exception {
        String invalidJson = """
                {
                  "code": "",
                  "firstName": "",
                  "lastName": "",
                  "email": "incorrect",
                  "birthDate": "2030-01-01",
                  "className": ""
                }
                """;

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation error"))
                .andExpect(jsonPath("$.validationErrors.code").exists())
                .andExpect(jsonPath("$.validationErrors.firstName").exists())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.birthDate").exists())
                .andExpect(jsonPath("$.validationErrors.className").exists());
    }

    @Test
    void updatesAStudent() throws Exception {
        student.setClassName("1ère année B");
        when(studentService.updateStudent(eq(1L), any(Student.class))).thenReturn(student);

        mockMvc.perform(put("/api/students/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.className").value("1ère année B"));
    }

    @Test
    void deletesAStudent() throws Exception {
        doNothing().when(studentService).deleteStudent(1L);

        mockMvc.perform(delete("/api/students/1"))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
    }

    @Test
    void returnsNotFoundForMissingStudent() throws Exception {
        when(studentService.getStudentById(12L))
                .thenThrow(new ResourceNotFoundException(
                        "Étudiant introuvable avec l’identifiant 12."
                ));

        mockMvc.perform(get("/api/students/12"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message")
                        .value("Étudiant introuvable avec l’identifiant 12."))
                .andExpect(jsonPath("$.path").value("/api/students/12"));
    }

    @Test
    void returnsConflictForDuplicateStudent() throws Exception {
        when(studentService.createStudent(any(Student.class)))
                .thenThrow(new DuplicateResourceException(
                        "Un étudiant avec le code ETU-001 existe déjà."
                ));

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_JSON))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message")
                        .value("Un étudiant avec le code ETU-001 existe déjà."));
    }
}
