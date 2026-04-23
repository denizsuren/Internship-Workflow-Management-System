package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.AssessmentRequest;
import com.eternia.iwmsBackend.report.dto.ReportMapper;
import com.eternia.iwmsBackend.report.dto.ReportRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class InternshipReportService {

    private final InternshipReportRepository reportRepository;

    public InternshipReportService(InternshipReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public ReportResponse createDraft(ReportRequest request, User currentUser) {
        InternshipReport report = ReportMapper.toEntity(request);
        report.setId(null);
        report.setStudentId(currentUser.getId());
        report.setSubmitted(false);
        report.setStatus(ReportStatus.DRAFT);
        report.setCertificationStatus(CertificationStatus.NOT_REQUESTED);
        report.setStatusHistory("Draft created at " + LocalDateTime.now());

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    public List<ReportResponse> getAllReports(User currentUser) {
        List<InternshipReport> reports = canViewAllReports(currentUser)
                ? reportRepository.findAll()
                : reportRepository.findAllByStudentId(currentUser.getId());

        return reports
                .stream()
                .map(ReportMapper::toResponse)
                .toList();
    }

    public ReportResponse getReportById(Long id, User currentUser) {
        InternshipReport report = findReportEntity(id, currentUser);
        return ReportMapper.toResponse(report);
    }

    public ReportResponse updateDraft(Long id, ReportRequest request, User currentUser) {
        InternshipReport existing = findReportEntity(id, currentUser);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new BadRequestException("Submitted reports cannot be edited");
        }

        existing.setCompanyName(request.getCompanyName());
        existing.setStartDate(request.getStartDate());
        existing.setEndDate(request.getEndDate());
        existing.setAttendanceRate(request.getAttendanceRate());
        existing.setReportFileName(request.getReportFileName());

        InternshipReport saved = reportRepository.save(existing);
        return ReportMapper.toResponse(saved);
    }

    public void deleteReport(Long id, User currentUser) {
        InternshipReport existing = findReportEntity(id, currentUser);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new BadRequestException("Submitted reports cannot be deleted");
        }

        reportRepository.delete(existing);
    }

    public ReportResponse submitReport(Long id, User currentUser) {
        InternshipReport report = findReportEntity(id, currentUser);

        if (report.getCompanyName() == null || report.getCompanyName().isBlank()) {
            throw new BadRequestException("Company name is required");
        }

        if (report.getStartDate() == null || report.getEndDate() == null) {
            throw new BadRequestException("Start date and end date are required");
        }

        if (report.getEndDate().isBefore(report.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        long totalDays = ChronoUnit.DAYS.between(report.getStartDate(), report.getEndDate()) + 1;
        if (totalDays < 20) {
            throw new BadRequestException("Internship duration must be at least 20 days");
        }

        if (report.getAttendanceRate() == null) {
            throw new BadRequestException("Attendance rate is required");
        }

        if (report.getAttendanceRate() < 80) {
            throw new BadRequestException("Attendance rate must be at least 80%");
        }

        report.setSubmitted(true);
        report.setStatus(ReportStatus.PENDING);
        report.setCertificationStatus(CertificationStatus.PENDING);
        report.setStatusHistory(appendHistory(report.getStatusHistory(), "Report submitted and waiting for supervisor certification"));

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    public List<ReportResponse> getPendingAssessments() {
        return reportRepository.findByStatus(ReportStatus.PENDING)
                .stream()
                .filter(report -> report.getCertificationStatus() == CertificationStatus.CERTIFIED)
                .map(ReportMapper::toResponse)
                .toList();
    }

    public ReportResponse assessReport(Long id, AssessmentRequest request) {
    InternshipReport report = reportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
        if (report.getStatus() != ReportStatus.PENDING) {
            throw new BadRequestException("Only pending reports can be assessed");
        }

        if (report.getCertificationStatus() != CertificationStatus.CERTIFIED) {
            throw new BadRequestException("Supervisor certification is required before assessment");
        }

        if (request.getDecision() == null || request.getDecision().isBlank()) {
            throw new BadRequestException("Assessment decision is required");
        }

        String decision = request.getDecision().trim().toUpperCase();
        if (!decision.equals(ReportStatus.APPROVED.name()) && !decision.equals(ReportStatus.REJECTED.name())) {
            throw new BadRequestException("Decision must be APPROVED or REJECTED");
        }

        if (request.getFeedback() == null || request.getFeedback().isBlank()) {
            throw new BadRequestException("Assessment feedback is required");
        }

        report.setStatus(ReportStatus.valueOf(decision));
        report.setCoordinatorFeedback(request.getFeedback().trim());
        report.setAssessedAt(LocalDateTime.now());
        report.setStatusHistory(appendHistory(
                report.getStatusHistory(),
                "Coordinator assessment completed with decision " + decision
        ));

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    private InternshipReport findReportEntity(Long id, User currentUser) {
        if (canViewAllReports(currentUser)) {
            return reportRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
        }

        return reportRepository.findByIdAndStudentId(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
    }

    private boolean canViewAllReports(User currentUser) {
        return currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.COORDINATOR;
    }

    private String appendHistory(String existing, String entry) {
        String timestampedEntry = LocalDateTime.now() + " - " + entry;
        if (existing == null || existing.isBlank()) {
            return timestampedEntry;
        }
        return existing + "\n" + timestampedEntry;
    }
}

