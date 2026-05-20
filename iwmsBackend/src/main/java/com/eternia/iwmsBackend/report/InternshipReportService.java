package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.ReportAssessmentRequest;
import com.eternia.iwmsBackend.report.dto.ReportMapper;
import com.eternia.iwmsBackend.report.dto.ReportRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import com.eternia.iwmsBackend.semester.InternshipSemesterRepository;
import com.eternia.iwmsBackend.semester.SemesterStatus;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class InternshipReportService {

    private static final long MAX_REPORT_FILE_SIZE_BYTES = 10L * 1024L * 1024L;
    private static final byte[] PDF_SIGNATURE = new byte[] {'%', 'P', 'D', 'F', '-'};

    private final InternshipReportRepository reportRepository;
    private final InternshipSemesterRepository semesterRepository;

    public InternshipReportService(InternshipReportRepository reportRepository,
                                   InternshipSemesterRepository semesterRepository) {
        this.reportRepository = reportRepository;
        this.semesterRepository = semesterRepository;
    }

    public ReportResponse createDraft(ReportRequest request, User currentUser) {
        return createDraft(request, null, currentUser);
    }

    public ReportResponse createDraft(ReportRequest request, MultipartFile reportFile, User currentUser) {
        InternshipReport report = ReportMapper.toEntity(request);
        report.setId(null);
        report.setStudentId(currentUser.getId());
        report.setSubmitted(false);
        report.setStatus(ReportStatus.DRAFT);
        report.setCertificationStatus(CertificationStatus.NOT_REQUESTED);
        report.setStatusHistory(appendHistory(null, "Report draft created"));
        applyReportUpload(report, reportFile);

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    public List<ReportResponse> getAllReports(User currentUser) {
        List<InternshipReport> reports = canViewAllReports(currentUser)
                ? reportRepository.findAll()
                : reportRepository.findAllByStudentId(currentUser.getId());

        return reports.stream()
                .map(ReportMapper::toResponse)
                .toList();
    }

    public ReportResponse getReportById(Long id, User currentUser) {
        InternshipReport report = findReportEntity(id, currentUser);
        return ReportMapper.toResponse(report);
    }

    public ReportResponse updateDraft(Long id, ReportRequest request, User currentUser) {
        return updateDraft(id, request, null, currentUser);
    }

    public ReportResponse updateDraft(Long id, ReportRequest request, MultipartFile reportFile, User currentUser) {
        InternshipReport existing = findReportEntity(id, currentUser);

        if (Boolean.TRUE.equals(existing.isSubmitted())) {
            throw new BadRequestException("Submitted reports cannot be edited");
        }

        existing.setCompanyName(request.getCompanyName());
        existing.setStartDate(request.getStartDate());
        existing.setEndDate(request.getEndDate());
        existing.setAttendanceRate(request.getAttendanceRate());
        existing.setReportFileName(request.getReportFileName());
        applyReportUpload(existing, reportFile);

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

        validateActiveSemesterRestriction();

        if (report.getCompanyName() == null || report.getCompanyName().isBlank()) {
            throw new BadRequestException("Company name is required");
        }

        if (report.getStartDate() == null || report.getEndDate() == null) {
            throw new BadRequestException("Start date and end date are required");
        }

        if (report.getEndDate().isBefore(report.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        long workingDays = countWorkingDays(report.getStartDate(), report.getEndDate());
        if (workingDays < 20) {
            throw new BadRequestException("Internship duration must be at least 20 working days");
        }

        if (report.getAttendanceRate() == null) {
            throw new BadRequestException("Attendance rate is required");
        }

        if (report.getAttendanceRate() < 0 || report.getAttendanceRate() > 100) {
            throw new BadRequestException("Attendance rate must be between 0 and 100");
        }

        if (report.getAttendanceRate() < 80) {
            throw new BadRequestException("Attendance rate must be at least 80%");
        }

        validateStoredReportUpload(report);

        validateNoDuplicateOrganization(report, currentUser);

        report.setSubmitted(true);
        report.setStatus(ReportStatus.PENDING);
        report.setCertificationStatus(CertificationStatus.PENDING);
        report.setStatusHistory(
                appendHistory(
                        report.getStatusHistory(),
                        "Report submitted and waiting for supervisor certification"
                )
        );

        InternshipReport saved = reportRepository.save(report);
        return ReportMapper.toResponse(saved);
    }

    public List<ReportResponse> getPendingAssessments(User currentUser) {
        if (!canAssessReports(currentUser)) {
            throw new BadRequestException("Only coordinator or admin can view pending assessments");
        }

        return reportRepository.findAll()
                .stream()
                .filter(this::isReadyForAssessment)
                .map(ReportMapper::toResponse)
                .toList();
    }

    public ReportResponse assessReport(Long id, ReportAssessmentRequest request, User currentUser) {
        if (!canAssessReports(currentUser)) {
            throw new BadRequestException("Only coordinator or admin can assess internship reports");
        }

        InternshipReport report = reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found"));

        if (!isReadyForAssessment(report)) {
            throw new BadRequestException("Only certified internship reports are ready for assessment");
        }

        if (request.getDecision() == null || request.getDecision().isBlank()) {
            throw new BadRequestException("Assessment decision is required");
        }

        if (request.getFeedback() == null || request.getFeedback().isBlank()) {
            throw new BadRequestException("Assessment feedback is required");
        }

        String normalizedDecision = request.getDecision().trim().toUpperCase();
        ReportStatus nextStatus;
        switch (normalizedDecision) {
            case "APPROVED":
                nextStatus = ReportStatus.APPROVED;
                break;
            case "REJECTED":
                nextStatus = ReportStatus.REJECTED;
                break;
            default:
                throw new BadRequestException("Assessment decision must be APPROVED or REJECTED");
        }

        report.setStatus(nextStatus);
        report.setCoordinatorFeedback(request.getFeedback().trim());
        report.setAssessedByEmail(currentUser.getEmail());
        report.setAssessedAt(LocalDateTime.now());
        report.setStatusHistory(
                appendHistory(
                        report.getStatusHistory(),
                        "Coordinator assessment completed with decision " + normalizedDecision
                )
        );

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

    private boolean canAssessReports(User currentUser) {
        return canViewAllReports(currentUser);
    }

    private boolean isReadyForAssessment(InternshipReport report) {
        return report.getStatus() == ReportStatus.CERTIFIED
                || (report.getStatus() == ReportStatus.PENDING
                && report.getCertificationStatus() == CertificationStatus.CERTIFIED);
    }

    private long countWorkingDays(LocalDate startDate, LocalDate endDate) {
        long workingDays = 0;
        LocalDate currentDate = startDate;

        while (!currentDate.isAfter(endDate)) {
            DayOfWeek dayOfWeek = currentDate.getDayOfWeek();

            if (dayOfWeek != DayOfWeek.SATURDAY && dayOfWeek != DayOfWeek.SUNDAY) {
                workingDays++;
            }

            currentDate = currentDate.plusDays(1);
        }

        return workingDays;
    }

    private void validateNoDuplicateOrganization(InternshipReport report, User currentUser) {
        String normalizedCompanyName = normalizeCompanyName(report.getCompanyName());

        boolean hasDuplicateCompany = reportRepository.findAllByStudentId(currentUser.getId())
                .stream()
                .filter(existing -> existing.getId() != null && !existing.getId().equals(report.getId()))
                .filter(existing -> Boolean.TRUE.equals(existing.isSubmitted()))
                .map(InternshipReport::getCompanyName)
                .map(this::normalizeCompanyName)
                .anyMatch(normalizedCompanyName::equals);

        if (hasDuplicateCompany) {
            throw new BadRequestException("You cannot submit two internships for the same organization");
        }
    }

    private void validateActiveSemesterRestriction() {
        var semesters = semesterRepository.findAll();
        if (semesters.isEmpty()) {
            return;
        }

        boolean hasActiveSemester = semesters.stream()
                .anyMatch(semester -> semester.getStatus() == SemesterStatus.ACTIVE);

        if (!hasActiveSemester) {
            throw new BadRequestException(
                    "Internship report submission is currently closed because there is no active semester"
            );
        }
    }

    private void applyReportUpload(InternshipReport report, MultipartFile reportFile) {
        if (reportFile == null) {
            return;
        }

        byte[] fileData = validateReportUpload(reportFile);
        String originalFilename = reportFile.getOriginalFilename();
        String cleanFilename = originalFilename == null ? "" : originalFilename.trim();

        report.setReportFileName(cleanFilename);
        report.setReportFileData(fileData);
        report.setReportFileContentType(reportFile.getContentType());
        report.setReportFileSize(reportFile.getSize());
    }

    private byte[] validateReportUpload(MultipartFile reportFile) {
        if (reportFile.isEmpty() || reportFile.getSize() <= 0) {
            throw new BadRequestException("Signed PDF report upload cannot be empty");
        }

        if (reportFile.getSize() > MAX_REPORT_FILE_SIZE_BYTES) {
            throw new BadRequestException("Report PDF must not exceed 10 MB");
        }

        String originalFilename = reportFile.getOriginalFilename();
        if (originalFilename == null || originalFilename.isBlank()) {
            throw new BadRequestException("Report file name is required");
        }

        if (!originalFilename.trim().toLowerCase().endsWith(".pdf")) {
            throw new BadRequestException("Report file must have a .pdf extension");
        }

        byte[] fileData;
        try {
            fileData = reportFile.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Could not read uploaded report file");
        }

        if (!hasPdfSignature(fileData)) {
            throw new BadRequestException("Report file content is not a valid PDF");
        }

        return fileData;
    }

    private void validateStoredReportUpload(InternshipReport report) {
        if (report.getReportFileData() == null || report.getReportFileData().length == 0) {
            throw new BadRequestException("Signed PDF report upload is required");
        }

        if (report.getReportFileName() == null || report.getReportFileName().isBlank()) {
            throw new BadRequestException("Report file name is required");
        }

        if (!report.getReportFileName().trim().toLowerCase().endsWith(".pdf")) {
            throw new BadRequestException("Report file must have a .pdf extension");
        }

        if (!hasPdfSignature(report.getReportFileData())) {
            throw new BadRequestException("Report file content is not a valid PDF");
        }
    }

    private boolean hasPdfSignature(byte[] fileData) {
        if (fileData == null || fileData.length < PDF_SIGNATURE.length) {
            return false;
        }

        for (int index = 0; index < PDF_SIGNATURE.length; index++) {
            if (fileData[index] != PDF_SIGNATURE[index]) {
                return false;
            }
        }

        return true;
    }

    private String normalizeCompanyName(String companyName) {
        return companyName == null
                ? ""
                : companyName.trim().replaceAll("\\s+", " ").toLowerCase();
    }

    private String appendHistory(String existing, String entry) {
        String timestampedEntry = LocalDateTime.now() + " - " + entry;
        if (existing == null || existing.isBlank()) {
            return timestampedEntry;
        }
        return existing + "\n" + timestampedEntry;
    }
}
