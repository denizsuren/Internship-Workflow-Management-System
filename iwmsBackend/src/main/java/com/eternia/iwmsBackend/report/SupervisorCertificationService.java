package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.SupervisorCertificationContextResponse;
import com.eternia.iwmsBackend.report.dto.SupervisorCertificationSubmitRequest;
import com.eternia.iwmsBackend.supervisor.SupervisorRequest;
import com.eternia.iwmsBackend.supervisor.SupervisorRequestRepository;
import com.eternia.iwmsBackend.supervisor.SupervisorRequestStatus;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Set;

@Service
public class SupervisorCertificationService {

    private static final Set<String> ALLOWED_METHODS = Set.of("E_SIGNATURE", "SIGNED_UPLOAD");

    private final SupervisorRequestRepository supervisorRequestRepository;
    private final InternshipReportRepository reportRepository;
    private final UserRepository userRepository;

    public SupervisorCertificationService(SupervisorRequestRepository supervisorRequestRepository,
                                          InternshipReportRepository reportRepository,
                                          UserRepository userRepository) {
        this.supervisorRequestRepository = supervisorRequestRepository;
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
    }

    public SupervisorCertificationContextResponse getCertificationContext(String accessToken) {
        SupervisorRequest supervisorRequest = findRequestByToken(accessToken);
        InternshipReport report = findReportForRequest(supervisorRequest);

        if (supervisorRequest.getStatus() != SupervisorRequestStatus.VERIFIED
                && report.getStatus() != ReportStatus.CERTIFIED
                && report.getStatus() != ReportStatus.APPROVED
                && report.getStatus() != ReportStatus.REJECTED) {
            throw new BadRequestException("Verify the token and OTP before opening the certification form");
        }

        return toContextResponse(supervisorRequest, report);
    }

    public SupervisorCertificationContextResponse submitCertification(SupervisorCertificationSubmitRequest request) {
        validateSubmitRequest(request);

        SupervisorRequest supervisorRequest = findRequestByToken(request.getAccessToken());
        if (supervisorRequest.getStatus() != SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Token verification must be completed before certification");
        }

        InternshipReport report = findReportForRequest(supervisorRequest);
        if (report.getStatus() == ReportStatus.CERTIFIED) {
            throw new BadRequestException("This internship report has already been certified");
        }

        if (report.getStatus() == ReportStatus.APPROVED || report.getStatus() == ReportStatus.REJECTED) {
            throw new BadRequestException("Finalized internship reports cannot be certified again");
        }

        String certificationMethod = request.getCertificationMethod().trim().toUpperCase();
        if (!ALLOWED_METHODS.contains(certificationMethod)) {
            throw new BadRequestException("Certification method is invalid");
        }

        if ("SIGNED_UPLOAD".equals(certificationMethod)
                && (request.getSignedDocumentName() == null || request.getSignedDocumentName().isBlank())) {
            throw new BadRequestException("Signed document file name is required for upload-based certification");
        }

        LocalDateTime now = LocalDateTime.now();

        report.setInternshipResultSummary(request.getInternshipResultSummary().trim());
        report.setReportEvaluationSummary(request.getReportEvaluationSummary().trim());
        report.setSupervisorComments(normalizeOptionalValue(request.getSupervisorComments()));
        report.setCertificationMethod(certificationMethod);
        report.setSignedDocumentName(normalizeOptionalValue(request.getSignedDocumentName()));
        report.setCertifiedByEmail(supervisorRequest.getSupervisorEmail());
        report.setCertifiedAt(now);
        report.setCertificationStatus(CertificationStatus.CERTIFIED);
        report.setCertificationSubmittedAt(now);
        report.setStatus(ReportStatus.CERTIFIED);
        report.setStatusHistory(
                appendHistory(
                        report.getStatusHistory(),
                        now,
                        "Supervisor certification submitted and report moved to assessment queue"
                )
        );

        InternshipReport saved = reportRepository.save(report);
        supervisorRequest.setAccessUsed(true);
        supervisorRequest.setAccessUsedAt(now);
        supervisorRequest.setStatus(SupervisorRequestStatus.COMPLETED);
        supervisorRequest.setStatusHistory(
                appendHistory(supervisorRequest.getStatusHistory(), now, "Supervisor certification submitted")
        );
        supervisorRequestRepository.save(supervisorRequest);
        return toContextResponse(supervisorRequest, saved);
    }

    private void validateSubmitRequest(SupervisorCertificationSubmitRequest request) {
        if (request.getAccessToken() == null || request.getAccessToken().isBlank()) {
            throw new BadRequestException("Access token is required");
        }

        if (request.getInternshipResultSummary() == null || request.getInternshipResultSummary().isBlank()) {
            throw new BadRequestException("Internship result summary is required");
        }

        if (request.getReportEvaluationSummary() == null || request.getReportEvaluationSummary().isBlank()) {
            throw new BadRequestException("Internship report evaluation is required");
        }

        if (request.getCertificationMethod() == null || request.getCertificationMethod().isBlank()) {
            throw new BadRequestException("Certification method is required");
        }
    }

    private SupervisorRequest findRequestByToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new BadRequestException("Access token is required");
        }

        return supervisorRequestRepository.findByAccessToken(accessToken.trim())
                .orElseThrow(() -> new BadRequestException("Invalid access token"));
    }

    private InternshipReport findReportForRequest(SupervisorRequest supervisorRequest) {
        if (supervisorRequest.getReportId() == null) {
            throw new ResourceNotFoundException("Linked internship report not found");
        }

        return reportRepository.findById(supervisorRequest.getReportId())
                .orElseThrow(() -> new ResourceNotFoundException("Linked internship report not found"));
    }

    private SupervisorCertificationContextResponse toContextResponse(SupervisorRequest supervisorRequest,
                                                                    InternshipReport report) {
        String studentName = userRepository.findById(report.getStudentId())
                .map(User::getFullName)
                .orElse("Student #" + report.getStudentId());

        return new SupervisorCertificationContextResponse(
                report.getId(),
                supervisorRequest.getId(),
                studentName,
                supervisorRequest.getSupervisorEmail(),
                report.getCompanyName(),
                report.getStartDate(),
                report.getEndDate(),
                report.getStatus() != null ? report.getStatus().name() : null,
                report.getCertificationMethod(),
                report.getSignedDocumentName(),
                report.getCertifiedAt()
        );
    }

    private String normalizeOptionalValue(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String appendHistory(String existing, LocalDateTime timestamp, String entry) {
        String timestampedEntry = timestamp + " - " + entry;
        if (existing == null || existing.isBlank()) {
            return timestampedEntry;
        }
        return existing + "\n" + timestampedEntry;
    }
}
