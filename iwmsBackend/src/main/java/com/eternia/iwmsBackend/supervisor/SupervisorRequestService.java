package com.eternia.iwmsBackend.supervisor;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.CertificationStatus;
import com.eternia.iwmsBackend.report.InternshipReport;
import com.eternia.iwmsBackend.report.InternshipReportRepository;
import com.eternia.iwmsBackend.report.ReportStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

@Service
public class SupervisorRequestService {

    private final SupervisorRequestRepository requestRepository;
    private final InternshipReportRepository reportRepository;
    private final SupervisorAccessDeliveryService deliveryService;

    private static final Set<String> PUBLIC_DOMAINS = Set.of(
            "gmail.com",
            "hotmail.com",
            "outlook.com",
            "yahoo.com"
    );
    private static final int ACCESS_EXPIRATION_HOURS = 72;

    public SupervisorRequestService(SupervisorRequestRepository requestRepository,
                                    InternshipReportRepository reportRepository,
                                    SupervisorAccessDeliveryService deliveryService) {
        this.requestRepository = requestRepository;
        this.reportRepository = reportRepository;
        this.deliveryService = deliveryService;
    }

    public SupervisorRequest createRequest(SupervisorRequest request) {
        validateSupervisorEmail(request.getSupervisorEmail());
        validateStudentId(request.getStudentId());

        request.setId(null);
        request.setStatus(SupervisorRequestStatus.PENDING);
        request.setAccessToken(null);
        request.setOtpCode(null);
        request.setVerified(false);
        request.setAccessUsed(false);
        request.setVerifiedAt(null);
        request.setTokenExpiresAt(null);
        request.setAccessUsedAt(null);

        return requestRepository.save(request);
    }

    public List<SupervisorRequest> getAllRequests() {
        return requestRepository.findAll();
    }

    public SupervisorRequest getRequestById(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supervisor request not found"));
    }

    public SupervisorRequest approveRequest(Long id) {
        SupervisorRequest request = getRequestById(id);

        if (request.getStatus() == SupervisorRequestStatus.REJECTED) {
            throw new BadRequestException("Rejected request cannot be approved");
        }

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Already verified request cannot be approved again");
        }

        if (request.getStatus() == SupervisorRequestStatus.COMPLETED) {
            throw new BadRequestException("Completed request cannot be approved again");
        }

        request.setStatus(SupervisorRequestStatus.APPROVED);
        request.setAccessToken(UUID.randomUUID().toString());
        request.setOtpCode(generateOtp());
        request.setVerified(false);
        request.setAccessUsed(false);
        request.setVerifiedAt(null);
        request.setAccessUsedAt(null);
        request.setTokenExpiresAt(LocalDateTime.now().plusHours(ACCESS_EXPIRATION_HOURS));

        SupervisorRequest saved = requestRepository.save(request);
        deliveryService.deliverCredentials(saved, "http://localhost:5173/supervisor-access?token=" + saved.getAccessToken());

        return saved;
    }

    public SupervisorRequest rejectRequest(Long id) {
        SupervisorRequest request = getRequestById(id);

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Verified request cannot be rejected");
        }

        if (request.getStatus() == SupervisorRequestStatus.COMPLETED) {
            throw new BadRequestException("Completed request cannot be rejected");
        }

        request.setStatus(SupervisorRequestStatus.REJECTED);

        return requestRepository.save(request);
    }

    public void deleteRequest(Long id) {
        SupervisorRequest request = getRequestById(id);

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Verified request cannot be deleted");
        }

        requestRepository.delete(request);
    }

    public SupervisorRequest verifyAccess(VerifyAccessRequest verifyRequest) {
        if (verifyRequest.getAccessToken() == null || verifyRequest.getAccessToken().isBlank()) {
            throw new BadRequestException("Access token is required");
        }

        if (verifyRequest.getOtpCode() == null || verifyRequest.getOtpCode().isBlank()) {
            throw new BadRequestException("OTP code is required");
        }

        SupervisorRequest request = requestRepository.findByAccessToken(verifyRequest.getAccessToken())
                .orElseThrow(() -> new BadRequestException("Invalid access token"));

        expireRequestIfNeeded(request);

        if (request.getStatus() != SupervisorRequestStatus.APPROVED
                && request.getStatus() != SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Request is not in approved state");
        }

        if (Boolean.TRUE.equals(request.getAccessUsed())) {
            throw new BadRequestException("This access token has already been used");
        }

        if (!request.getOtpCode().equals(verifyRequest.getOtpCode())) {
            throw new BadRequestException("Invalid OTP code");
        }

        request.setVerified(true);
        request.setStatus(SupervisorRequestStatus.VERIFIED);
        if (request.getVerifiedAt() == null) {
            request.setVerifiedAt(LocalDateTime.now());
        }

        return requestRepository.save(request);
    }

    public SupervisorAccessContextResponse getAccessContext(String accessToken) {
        SupervisorRequest request = findValidVerifiedRequest(accessToken);
        InternshipReport report = findLatestSubmittedReport(request.getStudentId());

        return new SupervisorAccessContextResponse(
                request.getId(),
                request.getStudentId(),
                report.getId(),
                report.getCompanyName() != null ? report.getCompanyName() : request.getCompanyName(),
                request.getSupervisorEmail(),
                report.getStatus().name(),
                report.getCertificationStatus() != null ? report.getCertificationStatus().name() : null,
                request.getTokenExpiresAt()
        );
    }

    public SupervisorAccessContextResponse submitCertification(String accessToken, CertificationSubmissionRequest submissionRequest) {
        if (submissionRequest.getEvaluation() == null || submissionRequest.getEvaluation().isBlank()) {
            throw new BadRequestException("Evaluation is required");
        }

        if (submissionRequest.getSignature() == null || submissionRequest.getSignature().isBlank()) {
            throw new BadRequestException("Signature is required");
        }

        SupervisorRequest request = findValidVerifiedRequest(accessToken);
        InternshipReport report = findLatestSubmittedReport(request.getStudentId());

        report.setSupervisorEvaluation(submissionRequest.getEvaluation().trim());
        report.setSupervisorComment(submissionRequest.getComments() != null ? submissionRequest.getComments().trim() : null);
        report.setSupervisorSignature(submissionRequest.getSignature().trim());
        report.setCertificationStatus(CertificationStatus.CERTIFIED);
        report.setCertificationSubmittedAt(LocalDateTime.now());
        report.setStatusHistory(appendHistory(report.getStatusHistory(), "Supervisor certification submitted"));
        reportRepository.save(report);

        request.setAccessUsed(true);
        request.setAccessUsedAt(LocalDateTime.now());
        request.setStatus(SupervisorRequestStatus.COMPLETED);
        requestRepository.save(request);

        return new SupervisorAccessContextResponse(
                request.getId(),
                request.getStudentId(),
                report.getId(),
                report.getCompanyName(),
                request.getSupervisorEmail(),
                report.getStatus().name(),
                report.getCertificationStatus().name(),
                request.getTokenExpiresAt()
        );
    }

    private void validateSupervisorEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("Supervisor email is required");
        }

        if (!email.contains("@")) {
            throw new BadRequestException("Supervisor email is invalid");
        }

        String domain = email.substring(email.indexOf("@") + 1).toLowerCase();

        if (PUBLIC_DOMAINS.contains(domain)) {
            throw new BadRequestException("Public email domains are not allowed");
        }
    }

    private void validateStudentId(Long studentId) {
        if (studentId == null) {
            throw new BadRequestException("Student id is required");
        }
    }

    private SupervisorRequest findValidVerifiedRequest(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new BadRequestException("Access token is required");
        }

        SupervisorRequest request = requestRepository.findByAccessToken(accessToken)
                .orElseThrow(() -> new BadRequestException("Invalid access token"));

        expireRequestIfNeeded(request);

        if (!Boolean.TRUE.equals(request.getVerified())) {
            throw new BadRequestException("OTP verification is required");
        }

        if (Boolean.TRUE.equals(request.getAccessUsed())) {
            throw new BadRequestException("This access token has already been used");
        }

        if (request.getStatus() != SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Supervisor access is not active");
        }

        return request;
    }

    private InternshipReport findLatestSubmittedReport(Long studentId) {
        InternshipReport report = reportRepository.findTopByStudentIdAndSubmittedTrueOrderByCreatedAtDesc(studentId)
                .orElseThrow(() -> new BadRequestException("No submitted internship report found for this student"));

        if (report.getStatus() == ReportStatus.APPROVED || report.getStatus() == ReportStatus.REJECTED) {
            throw new BadRequestException("Internship report is already finalized");
        }

        return report;
    }

    private void expireRequestIfNeeded(SupervisorRequest request) {
        if (request.getTokenExpiresAt() != null && request.getTokenExpiresAt().isBefore(LocalDateTime.now())) {
            if (request.getStatus() != SupervisorRequestStatus.EXPIRED) {
                request.setStatus(SupervisorRequestStatus.EXPIRED);
                requestRepository.save(request);
            }
            throw new BadRequestException("Access token has expired");
        }
    }

    private String generateOtp() {
        int otp = 100000 + new Random().nextInt(900000);
        return String.valueOf(otp);
    }

    private String appendHistory(String existing, String entry) {
        String timestampedEntry = LocalDateTime.now() + " - " + entry;
        if (existing == null || existing.isBlank()) {
            return timestampedEntry;
        }
        return existing + "\n" + timestampedEntry;
    }
}
