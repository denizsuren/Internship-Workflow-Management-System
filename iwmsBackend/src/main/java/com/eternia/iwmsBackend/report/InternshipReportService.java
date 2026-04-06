package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.ReportMapper;
import com.eternia.iwmsBackend.report.dto.ReportRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class InternshipReportService {

    private final InternshipReportRepository reportRepository;

    public InternshipReportService(InternshipReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public ReportResponse createDraft(ReportRequest request) {
        InternshipReport report = ReportMapper.toEntity(request);
        report.setId(null);
        report.setSubmitted(false);
        report.setStatus(ReportStatus.DRAFT);

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    public List<ReportResponse> getAllReports() {
        return reportRepository.findAll()
                .stream()
                .map(ReportMapper::toResponse)
                .toList();
    }

    public ReportResponse getReportById(Long id) {
        InternshipReport report = findReportEntity(id);
        return ReportMapper.toResponse(report);
    }

    public ReportResponse updateDraft(Long id, ReportRequest request) {
        InternshipReport existing = findReportEntity(id);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new BadRequestException("Submitted reports cannot be edited");
        }

        existing.setStudentId(request.getStudentId());
        existing.setCompanyName(request.getCompanyName());
        existing.setStartDate(request.getStartDate());
        existing.setEndDate(request.getEndDate());
        existing.setAttendanceRate(request.getAttendanceRate());
        existing.setReportFileName(request.getReportFileName());

        InternshipReport saved = reportRepository.save(existing);
        return ReportMapper.toResponse(saved);
    }

    public void deleteReport(Long id) {
        InternshipReport existing = findReportEntity(id);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new BadRequestException("Submitted reports cannot be deleted");
        }

        reportRepository.delete(existing);
    }

    public ReportResponse submitReport(Long id) {
        InternshipReport report = findReportEntity(id);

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

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    private InternshipReport findReportEntity(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));
    }
}