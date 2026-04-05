package com.eternia.iwmsBackend.report;

import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class InternshipReportService {

    private final InternshipReportRepository reportRepository;

    public InternshipReportService(InternshipReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public InternshipReport createDraft(InternshipReport report) {
        report.setId(null);
        report.setSubmitted(false);
        report.setStatus(ReportStatus.DRAFT);
        return reportRepository.save(report);
    }

    public List<InternshipReport> getAllReports() {
        return reportRepository.findAll();
    }

    public InternshipReport getReportById(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found"));
    }

    public InternshipReport updateDraft(Long id, InternshipReport updatedReport) {
        InternshipReport existing = getReportById(id);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new RuntimeException("Submitted reports cannot be edited");
        }

        existing.setStudentId(updatedReport.getStudentId());
        existing.setCompanyName(updatedReport.getCompanyName());
        existing.setStartDate(updatedReport.getStartDate());
        existing.setEndDate(updatedReport.getEndDate());
        existing.setAttendanceRate(updatedReport.getAttendanceRate());
        existing.setReportFileName(updatedReport.getReportFileName());

        return reportRepository.save(existing);
    }

    public void deleteReport(Long id) {
        InternshipReport existing = getReportById(id);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new RuntimeException("Submitted reports cannot be deleted");
        }

        reportRepository.delete(existing);
    }

    public InternshipReport submitReport(Long id) {
        InternshipReport report = getReportById(id);

        if (report.getCompanyName() == null || report.getCompanyName().isBlank()) {
            throw new RuntimeException("Company name is required");
        }

        if (report.getStartDate() == null || report.getEndDate() == null) {
            throw new RuntimeException("Start date and end date are required");
        }

        if (report.getEndDate().isBefore(report.getStartDate())) {
            throw new RuntimeException("End date cannot be before start date");
        }

        long totalDays = ChronoUnit.DAYS.between(report.getStartDate(), report.getEndDate()) + 1;
        if (totalDays < 20) {
            throw new RuntimeException("Internship duration must be at least 20 days");
        }

        if (report.getAttendanceRate() == null) {
            throw new RuntimeException("Attendance rate is required");
        }

        if (report.getAttendanceRate() < 80) {
            throw new RuntimeException("Attendance rate must be at least 80%");
        }

        report.setSubmitted(true);
        report.setStatus(ReportStatus.PENDING);

        return reportRepository.save(report);
    }
}