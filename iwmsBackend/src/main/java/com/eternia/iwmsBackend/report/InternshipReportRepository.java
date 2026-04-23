package com.eternia.iwmsBackend.report;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InternshipReportRepository extends JpaRepository<InternshipReport, Long> {
    List<InternshipReport> findAllByStudentId(Long studentId);

    Optional<InternshipReport> findByIdAndStudentId(Long id, Long studentId);

    Optional<InternshipReport> findTopByStudentIdAndStatusOrderByCreatedAtDesc(Long studentId, ReportStatus status);
    Optional<InternshipReport> findTopByStudentIdAndSubmittedTrueOrderByCreatedAtDesc(Long studentId);
    List<InternshipReport> findByStatus(ReportStatus status);
}
