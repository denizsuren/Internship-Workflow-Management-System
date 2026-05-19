package com.eternia.iwmsBackend.supervisor;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.company.CompanyRegistrationService;
import com.eternia.iwmsBackend.report.InternshipReport;
import com.eternia.iwmsBackend.report.InternshipReportRepository;
import com.eternia.iwmsBackend.report.ReportStatus;
import com.eternia.iwmsBackend.report.CertificationStatus;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorApprovalResponse;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorRequestMapper;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorRequestResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

@Service
public class SupervisorRequestService {

    private final SupervisorRequestRepository requestRepository;
    private final SupervisorRequestMapper requestMapper;
    private final CompanyRegistrationService companyRegistrationService;
    private final InternshipReportRepository reportRepository;

    private static final Set<String> PUBLIC_DOMAINS = Set.of(
            "gmail.com",
            "hotmail.com",
            "outlook.com",
            "yahoo.com"
    );

    private static final int ACCESS_EXPIRATION_HOURS = 72;
    private static final int MAX_FAILED_OTP_ATTEMPTS = 3;
    private static final int OTP_LOCKOUT_MINUTES = 15;

    public SupervisorRequestService(SupervisorRequestRepository requestRepository,
                                    SupervisorRequestMapper requestMapper,
                                    CompanyRegistrationService companyRegistrationService,
                                    InternshipReportRepository reportRepository) {
        this.requestRepository = requestRepository;
        this.requestMapper = requestMapper;
        this.companyRegistrationService = companyRegistrationService;
        this.reportRepository = reportRepository;
    }

    public SupervisorRequestResponse createRequest(SupervisorRequest request, User currentUser) {
        validateSupervisorEmail(request.getSupervisorEmail());
        InternshipReport report = findLatestSubmittedReport(currentUser);

        if (requestRepository.existsByReportIdAndStatusIn(
                report.getId(),
                List.of(
                        SupervisorRequestStatus.PENDING,
                        SupervisorRequestStatus.APPROVED,
                        SupervisorRequestStatus.VERIFIED
                )
        )) {
            throw new BadRequestException("An active supervisor request already exists for the latest submitted report");
        }

        request.setId(null);
        request.setStudentId(currentUser.getId());
        request.setReportId(report.getId());
        request.setCompanyName(report.getCompanyName());
        request.setStatus(SupervisorRequestStatus.PENDING);
        request.setAccessToken(null);
        request.setOtpCode(null);
        request.setVerified(false);
        request.setAccessUsed(false);
        request.setVerifiedAt(null);
        request.setTokenExpiresAt(null);
        request.setAccessUsedAt(null);
        request.setFailedOtpAttempts(0);
        request.setOtpLockedUntil(null);
        request.setStatusHistory(appendHistory(request.getStatusHistory(), "Supervisor request created"));

        SupervisorRequest savedRequest = requestRepository.save(request);
        appendReportHistory(report, "Supervisor request created for " + request.getSupervisorEmail());
        return requestMapper.toResponse(savedRequest);
    }

    public List<SupervisorRequestResponse> getAllRequests(User currentUser) {
        List<SupervisorRequest> requests = canManageAllRequests(currentUser)
                ? requestRepository.findAll()
                : requestRepository.findAllByStudentId(currentUser.getId());

        return requests.stream()
                .map(requestMapper::toResponse)
                .toList();
    }

    public SupervisorRequestResponse getRequestById(Long id, User currentUser) {
        return requestMapper.toResponse(findRequestEntity(id, currentUser));
    }

    public SupervisorApprovalResponse approveRequest(Long id) {
        SupervisorRequest request = getRequestEntityForStaff(id);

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
        request.setFailedOtpAttempts(0);
        request.setOtpLockedUntil(null);
        request.setTokenExpiresAt(LocalDateTime.now().plusHours(ACCESS_EXPIRATION_HOURS));
        request.setStatusHistory(
                appendHistory(request.getStatusHistory(), "Request approved and token issued")
        );

        SupervisorRequest savedRequest = requestRepository.save(request);
        appendReportHistoryForRequest(savedRequest, "Supervisor request approved and token issued");
        return requestMapper.toApprovalResponse(savedRequest);
    }

    public SupervisorRequestResponse rejectRequest(Long id) {
        SupervisorRequest request = getRequestEntityForStaff(id);

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Verified request cannot be rejected");
        }

        if (request.getStatus() == SupervisorRequestStatus.COMPLETED) {
            throw new BadRequestException("Completed request cannot be rejected");
        }

        request.setStatus(SupervisorRequestStatus.REJECTED);
        request.setStatusHistory(
                appendHistory(request.getStatusHistory(), "Request rejected by coordinator")
        );

        SupervisorRequest savedRequest = requestRepository.save(request);
        appendReportHistoryForRequest(savedRequest, "Supervisor request rejected by coordinator");
        return requestMapper.toResponse(savedRequest);
    }

    public void deleteRequest(Long id, User currentUser) {
        SupervisorRequest request = findRequestEntity(id, currentUser);

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Verified request cannot be deleted");
        }

        if (request.getStatus() == SupervisorRequestStatus.COMPLETED) {
            throw new BadRequestException("Completed request cannot be deleted");
        }

        request.setStatus(SupervisorRequestStatus.REJECTED);
        request.setAccessToken(null);
        request.setOtpCode(null);
        request.setVerified(false);
        request.setAccessUsed(false);
        request.setVerifiedAt(null);
        request.setTokenExpiresAt(null);
        request.setAccessUsedAt(null);
        request.setFailedOtpAttempts(0);
        request.setOtpLockedUntil(null);
        request.setStatusHistory(
                appendHistory(request.getStatusHistory(), "Request canceled by student")
        );

        SupervisorRequest savedRequest = requestRepository.save(request);
        appendReportHistoryForRequest(savedRequest, "Supervisor request canceled by student");
    }

    public SupervisorRequestResponse verifyAccess(VerifyAccessRequest verifyRequest) {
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

        validateOtpLockout(request);

        if (!request.getOtpCode().equals(verifyRequest.getOtpCode())) {
            registerFailedOtpAttempt(request);
            throw new BadRequestException(buildInvalidOtpMessage(request));
        }

        request.setFailedOtpAttempts(0);
        request.setOtpLockedUntil(null);
        request.setVerified(true);
        request.setStatus(SupervisorRequestStatus.VERIFIED);

        if (request.getVerifiedAt() == null) {
            request.setVerifiedAt(LocalDateTime.now());
        }

        request.setStatusHistory(
                appendHistory(request.getStatusHistory(), "Supervisor verified token and OTP")
        );

        SupervisorRequest savedRequest = requestRepository.save(request);
        appendReportHistoryForRequest(savedRequest, "Supervisor verified token and OTP");
        return requestMapper.toResponse(savedRequest);
    }

    public SupervisorAccessContextResponse getAccessContext(String accessToken) {
        SupervisorRequest request = findValidVerifiedRequest(accessToken);
        InternshipReport report = findReportForRequest(request);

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

    public SupervisorAccessContextResponse submitCertification(String accessToken,
                                                               CertificationSubmissionRequest submissionRequest) {
        if (submissionRequest.getEvaluation() == null || submissionRequest.getEvaluation().isBlank()) {
            throw new BadRequestException("Evaluation is required");
        }

        if (submissionRequest.getSignature() == null || submissionRequest.getSignature().isBlank()) {
            throw new BadRequestException("Signature is required");
        }

        SupervisorRequest request = findValidVerifiedRequest(accessToken);
        InternshipReport report = findReportForRequest(request);

        if (report.getStatus() == ReportStatus.APPROVED || report.getStatus() == ReportStatus.REJECTED) {
            throw new BadRequestException("Internship report is already finalized");
        }

        report.setSupervisorEvaluation(submissionRequest.getEvaluation().trim());
        report.setInternshipResultSummary(submissionRequest.getEvaluation().trim());
        report.setSupervisorComment(
                submissionRequest.getComments() != null
                        ? submissionRequest.getComments().trim()
                        : null
        );
        report.setSupervisorComments(
                submissionRequest.getComments() != null
                        ? submissionRequest.getComments().trim()
                        : null
        );
        report.setSupervisorSignature(submissionRequest.getSignature().trim());
        report.setCertificationStatus(CertificationStatus.CERTIFIED);
        report.setCertificationSubmittedAt(LocalDateTime.now());
        report.setCertifiedByEmail(request.getSupervisorEmail());
        report.setCertifiedAt(LocalDateTime.now());
        report.setCertificationMethod("E_SIGNATURE");
        report.setStatus(ReportStatus.CERTIFIED);
        report.setStatusHistory(
                appendHistory(
                        report.getStatusHistory(),
                        "Supervisor certification submitted and report moved to assessment queue"
                )
        );

        reportRepository.save(report);

        request.setAccessUsed(true);
        request.setAccessUsedAt(LocalDateTime.now());
        request.setStatus(SupervisorRequestStatus.COMPLETED);
        request.setStatusHistory(
                appendHistory(request.getStatusHistory(), "Supervisor certification submitted")
        );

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

        if (!companyRegistrationService.isApprovedDomain(domain)) {
            throw new BadRequestException("Supervisor email domain must belong to an approved company");
        }
    }

    private InternshipReport findLatestSubmittedReport(User currentUser) {
        return reportRepository.findTopByStudentIdAndStatusOrderByCreatedAtDesc(
                        currentUser.getId(),
                        ReportStatus.PENDING
                )
                .orElseThrow(() -> new BadRequestException(
                        "Submit your internship report before creating a supervisor request"
                ));
    }

    private SupervisorRequest getRequestEntityForStaff(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supervisor request not found"));
    }

    private SupervisorRequest findRequestEntity(Long id, User currentUser) {
        if (canManageAllRequests(currentUser)) {
            return getRequestEntityForStaff(id);
        }

        return requestRepository.findByIdAndStudentId(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Supervisor request not found"));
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

    private InternshipReport findReportForRequest(SupervisorRequest request) {
        if (request.getReportId() == null) {
            throw new BadRequestException("Supervisor request is not linked to an internship report");
        }

        return reportRepository.findById(request.getReportId())
                .orElseThrow(() -> new BadRequestException("Linked internship report not found"));
    }


    private void validateOtpLockout(SupervisorRequest request) {
        if (request.getOtpLockedUntil() != null && request.getOtpLockedUntil().isAfter(LocalDateTime.now())) {
            throw new BadRequestException("OTP verification is temporarily locked. Try again later.");
        }

        if (request.getOtpLockedUntil() != null && !request.getOtpLockedUntil().isAfter(LocalDateTime.now())) {
            request.setFailedOtpAttempts(0);
            request.setOtpLockedUntil(null);
            request.setStatusHistory(
                    appendHistory(request.getStatusHistory(), "OTP verification lockout expired")
            );
            requestRepository.save(request);
        }
    }

    private void registerFailedOtpAttempt(SupervisorRequest request) {
        int nextAttempts = request.getFailedOtpAttempts() == null
                ? 1
                : request.getFailedOtpAttempts() + 1;

        request.setFailedOtpAttempts(nextAttempts);

        if (nextAttempts >= MAX_FAILED_OTP_ATTEMPTS) {
            LocalDateTime lockedUntil = LocalDateTime.now().plusMinutes(OTP_LOCKOUT_MINUTES);
            request.setOtpLockedUntil(lockedUntil);
            request.setStatusHistory(
                    appendHistory(
                            request.getStatusHistory(),
                            "Failed OTP verification attempt " + nextAttempts + "/" + MAX_FAILED_OTP_ATTEMPTS
                                    + "; OTP verification locked until " + lockedUntil
                    )
            );
        } else {
            request.setStatusHistory(
                    appendHistory(
                            request.getStatusHistory(),
                            "Failed OTP verification attempt " + nextAttempts + "/" + MAX_FAILED_OTP_ATTEMPTS
                    )
            );
        }

        requestRepository.save(request);
    }

    private String buildInvalidOtpMessage(SupervisorRequest request) {
        if (request.getOtpLockedUntil() != null && request.getOtpLockedUntil().isAfter(LocalDateTime.now())) {
            return "Invalid OTP code. OTP verification is temporarily locked after too many failed attempts.";
        }

        int failedAttempts = request.getFailedOtpAttempts() == null ? 0 : request.getFailedOtpAttempts();
        int remainingAttempts = Math.max(0, MAX_FAILED_OTP_ATTEMPTS - failedAttempts);

        return "Invalid OTP code. Remaining attempts: " + remainingAttempts;
    }

    private void expireRequestIfNeeded(SupervisorRequest request) {
        if (request.getTokenExpiresAt() != null && request.getTokenExpiresAt().isBefore(LocalDateTime.now())) {
            if (request.getStatus() != SupervisorRequestStatus.EXPIRED) {
                request.setStatus(SupervisorRequestStatus.EXPIRED);
                request.setStatusHistory(
                        appendHistory(request.getStatusHistory(), "Access token expired before certification")
                );
                requestRepository.save(request);
                appendReportHistoryForRequest(request, "Supervisor request expired before certification");
            }
            throw new BadRequestException("Access token has expired");
        }
    }

    private void appendReportHistoryForRequest(SupervisorRequest request, String entry) {
        InternshipReport report = findReportForRequest(request);
        appendReportHistory(report, entry);
    }

    private void appendReportHistory(InternshipReport report, String entry) {
        report.setStatusHistory(appendHistory(report.getStatusHistory(), entry));
        reportRepository.save(report);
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

    private boolean canManageAllRequests(User currentUser) {
        return currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.COORDINATOR;
    }
}
