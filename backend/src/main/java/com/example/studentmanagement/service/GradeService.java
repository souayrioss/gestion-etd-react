package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.GradeRequest;
import com.example.studentmanagement.entity.Grade;
import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.repository.GradeRepository;
import com.example.studentmanagement.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class GradeService {

    private final GradeRepository gradeRepository;
    private final StudentRepository studentRepository;

    public GradeService(
            GradeRepository gradeRepository,
            StudentRepository studentRepository
    ) {
        this.gradeRepository = gradeRepository;
        this.studentRepository = studentRepository;
    }

    public List<Grade> getAllGrades() {
        return gradeRepository.findAll();
    }

    public Grade getGradeById(Long id) {
        return gradeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Note introuvable avec l’identifiant " + id + "."
                ));
    }

    public List<Grade> getGradesByStudentId(Long studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw studentNotFound(studentId);
        }
        return gradeRepository.findByStudentIdOrderByExamDateDesc(studentId);
    }

    @Transactional
    public Grade createGrade(GradeRequest request) {
        Student student = getStudentById(request.getStudentId());
        Grade grade = new Grade();
        copyRequestToGrade(request, grade, student);
        return gradeRepository.save(grade);
    }

    @Transactional
    public Grade updateGrade(Long id, GradeRequest request) {
        Grade grade = getGradeById(id);
        Student student = getStudentById(request.getStudentId());
        copyRequestToGrade(request, grade, student);
        return gradeRepository.save(grade);
    }

    @Transactional
    public void deleteGrade(Long id) {
        Grade grade = getGradeById(id);
        gradeRepository.delete(grade);
    }

    private Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> studentNotFound(id));
    }

    private ResourceNotFoundException studentNotFound(Long id) {
        return new ResourceNotFoundException(
                "Étudiant introuvable avec l’identifiant " + id + "."
        );
    }

    private void copyRequestToGrade(
            GradeRequest request,
            Grade grade,
            Student student
    ) {
        grade.setStudent(student);
        grade.setSubjectName(trim(request.getSubjectName()));
        grade.setValue(request.getValue());
        grade.setExamType(trim(request.getExamType()));
        grade.setExamDate(request.getExamDate());
    }

    private String trim(String value) {
        return value == null ? null : value.trim();
    }
}
