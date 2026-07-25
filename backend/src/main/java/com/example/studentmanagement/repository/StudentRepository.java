package com.example.studentmanagement.repository;

import com.example.studentmanagement.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByCode(String code);

    boolean existsByEmail(String email);

    boolean existsByCodeAndIdNot(String code, Long id);

    boolean existsByEmailAndIdNot(String email, Long id);
}
