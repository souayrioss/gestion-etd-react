package com.example.studentmanagement.service;

import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.exception.DuplicateResourceException;
import com.example.studentmanagement.exception.ResourceNotFoundException;
import com.example.studentmanagement.repository.GradeRepository;
import com.example.studentmanagement.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class StudentService {

    private final StudentRepository studentRepository;
    private final GradeRepository gradeRepository;

    public StudentService(
            StudentRepository studentRepository,
            GradeRepository gradeRepository
    ) {
        this.studentRepository = studentRepository;
        this.gradeRepository = gradeRepository;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Étudiant introuvable avec l’identifiant " + id + "."
                ));
    }

    @Transactional
    public Student createStudent(Student student) {
        normalize(student);
        student.setId(null);
        ensureUniqueForCreate(student);
        return studentRepository.save(student);
    }

    @Transactional
    public Student updateStudent(Long id, Student student) {
        Student existingStudent = getStudentById(id);
        normalize(student);
        ensureUniqueForUpdate(id, student);

        existingStudent.setCode(student.getCode());
        existingStudent.setFirstName(student.getFirstName());
        existingStudent.setLastName(student.getLastName());
        existingStudent.setEmail(student.getEmail());
        existingStudent.setBirthDate(student.getBirthDate());
        existingStudent.setClassName(student.getClassName());

        return studentRepository.save(existingStudent);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        gradeRepository.deleteByStudentId(id);
        studentRepository.delete(student);
    }

    private void ensureUniqueForCreate(Student student) {
        if (studentRepository.existsByCode(student.getCode())) {
            throw duplicateCode(student.getCode());
        }
        if (studentRepository.existsByEmail(student.getEmail())) {
            throw duplicateEmail(student.getEmail());
        }
    }

    private void ensureUniqueForUpdate(Long id, Student student) {
        if (studentRepository.existsByCodeAndIdNot(student.getCode(), id)) {
            throw duplicateCode(student.getCode());
        }
        if (studentRepository.existsByEmailAndIdNot(student.getEmail(), id)) {
            throw duplicateEmail(student.getEmail());
        }
    }

    private DuplicateResourceException duplicateCode(String code) {
        return new DuplicateResourceException(
                "Un étudiant avec le code " + code + " existe déjà."
        );
    }

    private DuplicateResourceException duplicateEmail(String email) {
        return new DuplicateResourceException(
                "Un étudiant avec l’adresse email " + email + " existe déjà."
        );
    }

    private void normalize(Student student) {
        student.setCode(trim(student.getCode()));
        student.setFirstName(trim(student.getFirstName()));
        student.setLastName(trim(student.getLastName()));
        String normalizedEmail = trim(student.getEmail());
        student.setEmail(normalizedEmail == null ? null : normalizedEmail.toLowerCase(Locale.ROOT));
        student.setClassName(trim(student.getClassName()));
    }

    private String trim(String value) {
        return value == null ? null : value.trim();
    }
}
