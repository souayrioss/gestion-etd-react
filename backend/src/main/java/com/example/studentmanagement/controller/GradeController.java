package com.example.studentmanagement.controller;

import com.example.studentmanagement.dto.GradeRequest;
import com.example.studentmanagement.entity.Grade;
import com.example.studentmanagement.service.GradeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/grades")
public class GradeController {

    private final GradeService gradeService;

    public GradeController(GradeService gradeService) {
        this.gradeService = gradeService;
    }

    @GetMapping
    public List<Grade> getAllGrades() {
        return gradeService.getAllGrades();
    }

    @GetMapping("/{id}")
    public Grade getGradeById(@PathVariable Long id) {
        return gradeService.getGradeById(id);
    }

    @GetMapping("/student/{studentId}")
    public List<Grade> getGradesByStudentId(@PathVariable Long studentId) {
        return gradeService.getGradesByStudentId(studentId);
    }

    @PostMapping
    public ResponseEntity<Grade> createGrade(
            @Valid @RequestBody GradeRequest request
    ) {
        Grade createdGrade = gradeService.createGrade(request);
        return ResponseEntity
                .created(URI.create("/api/grades/" + createdGrade.getId()))
                .body(createdGrade);
    }

    @PutMapping("/{id}")
    public Grade updateGrade(
            @PathVariable Long id,
            @Valid @RequestBody GradeRequest request
    ) {
        return gradeService.updateGrade(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGrade(@PathVariable Long id) {
        gradeService.deleteGrade(id);
        return ResponseEntity.noContent().build();
    }
}
