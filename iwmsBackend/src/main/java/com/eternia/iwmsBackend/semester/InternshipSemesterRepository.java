package com.eternia.iwmsBackend.semester;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InternshipSemesterRepository extends JpaRepository<InternshipSemester, Long> {
    List<InternshipSemester> findByStatus(SemesterStatus status);
}