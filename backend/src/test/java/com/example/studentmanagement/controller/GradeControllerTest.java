package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.GradeRequest;
import com.example.studentmanagement.entity.Grade;
import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.GlobalExceptionHandler;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.service.GradeService;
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
class GradeControllerTest {

    @Mock
    private GradeService gradeService;

    private MockMvc mockMvc;
    private Grade grade;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new GradeController(gradeService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        Student student = Student.builder()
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
                .examDate(LocalDate.now())
                .build();
    }

    @Test
    void getsAllGrades() throws Exception {
        when(gradeService.getAllGrades()).thenReturn(List.of(grade));

        mockMvc.perform(get("/api/grades"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(10))
                .andExpect(jsonPath("$[0].student.id").value(1))
                .andExpect(jsonPath("$[0].subjectName").value("Mathématiques"));
    }

    @Test
    void getsOneGrade() throws Exception {
        when(gradeService.getGradeById(10L)).thenReturn(grade);

        mockMvc.perform(get("/api/grades/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.value").value(15.5));
    }

    @Test
    void returnsNotFoundForMissingGrade() throws Exception {
        when(gradeService.getGradeById(99L))
                .thenThrow(new ResourceNotFoundException(
                        "Note introuvable avec l’identifiant 99."
                ));

        mockMvc.perform(get("/api/grades/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message")
                        .value("Note introuvable avec l’identifiant 99."));
    }

    @Test
    void createsAValidGrade() throws Exception {
        when(gradeService.createGrade(any(GradeRequest.class))).thenReturn(grade);

        mockMvc.perform(post("/api/grades")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validJson()))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/grades/10"))
                .andExpect(jsonPath("$.id").value(10));
    }

    @Test
    void rejectsMissingStudentId() throws Exception {
        assertInvalidPost("""
                {
                  "subjectName": "Mathématiques",
                  "value": 15,
                  "examType": "Examen",
                  "examDate": "%s"
                }
                """.formatted(LocalDate.now()), "studentId");
    }

    @Test
    void rejectsBlankSubject() throws Exception {
        assertInvalidPost(jsonWith("", 15, "Examen", LocalDate.now()), "subjectName");
    }

    @Test
    void rejectsNegativeValue() throws Exception {
        assertInvalidPost(jsonWith("Mathématiques", -1, "Examen", LocalDate.now()), "value");
    }

    @Test
    void rejectsValueAboveTwenty() throws Exception {
        assertInvalidPost(jsonWith("Mathématiques", 21, "Examen", LocalDate.now()), "value");
    }

    @Test
    void rejectsBlankExamType() throws Exception {
        assertInvalidPost(jsonWith("Mathématiques", 15, "", LocalDate.now()), "examType");
    }

    @Test
    void rejectsFutureExamDate() throws Exception {
        assertInvalidPost(
                jsonWith("Mathématiques", 15, "Examen", LocalDate.now().plusDays(1)),
                "examDate"
        );
    }

    @Test
    void updatesAGrade() throws Exception {
        grade.setValue(17.0);
        when(gradeService.updateGrade(eq(10L), any(GradeRequest.class)))
                .thenReturn(grade);

        mockMvc.perform(put("/api/grades/10")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validJson()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.value").value(17.0));
    }

    @Test
    void deletesAGrade() throws Exception {
        doNothing().when(gradeService).deleteGrade(10L);

        mockMvc.perform(delete("/api/grades/10"))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));
    }

    @Test
    void getsGradesForAStudent() throws Exception {
        when(gradeService.getGradesByStudentId(1L)).thenReturn(List.of(grade));

        mockMvc.perform(get("/api/grades/student/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].student.id").value(1));
    }

    @Test
    void returnsNotFoundForMissingStudent() throws Exception {
        when(gradeService.getGradesByStudentId(99L))
                .thenThrow(new ResourceNotFoundException(
                        "Étudiant introuvable avec l’identifiant 99."
                ));

        mockMvc.perform(get("/api/grades/student/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message")
                        .value("Étudiant introuvable avec l’identifiant 99."));
    }

    private void assertInvalidPost(String json, String fieldName) throws Exception {
        mockMvc.perform(post("/api/grades")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message")
                        .value("Certaines données sont invalides."))
                .andExpect(jsonPath("$.validationErrors." + fieldName).exists());
    }

    private String validJson() {
        return jsonWith("Mathématiques", 15.5, "Examen", LocalDate.now());
    }

    private String jsonWith(
            String subjectName,
            Number value,
            String examType,
            LocalDate examDate
    ) {
        return """
                {
                  "studentId": 1,
                  "subjectName": "%s",
                  "value": %s,
                  "examType": "%s",
                  "examDate": "%s"
                }
                """.formatted(subjectName, value, examType, examDate);
    }
}
