package com.eternia.iwmsBackend.supervisor;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.company.CompanyRegistrationService;
import com.eternia.iwmsBackend.report.InternshipReport;
import com.eternia.iwmsBackend.report.InternshipReportRepository;
import com.eternia.iwmsBackend.report.ReportStatus;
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
        request.setStatus(SupervisorRequestStatus.PENDING);
        request.setAccessToken(null);
        request.setOtpCode(null);
        request.setVerified(false);

        return requestMapper.toResponse(requestRepository.save(request));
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

        request.setStatus(SupervisorRequestStatus.APPROVED);
        request.setAccessToken(UUID.randomUUID().toString());
        request.setOtpCode(generateOtp());
        request.setVerified(false);

        return requestMapper.toApprovalResponse(requestRepository.save(request));
    }

    public SupervisorRequestResponse rejectRequest(Long id) {
        SupervisorRequest request = getRequestEntityForStaff(id);

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Verified request cannot be rejected");
        }

        request.setStatus(SupervisorRequestStatus.REJECTED);

        return requestMapper.toResponse(requestRepository.save(request));
    }

    public void deleteRequest(Long id, User currentUser) {
        SupervisorRequest request = findRequestEntity(id, currentUser);

        if (request.getStatus() == SupervisorRequestStatus.VERIFIED) {
            throw new BadRequestException("Verified request cannot be deleted");
        }

        requestRepository.delete(request);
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

        if (request.getStatus() != SupervisorRequestStatus.APPROVED) {
            throw new BadRequestException("Request is not in approved state");
        }

        if (!request.getOtpCode().equals(verifyRequest.getOtpCode())) {
            throw new BadRequestException("Invalid OTP code");
        }

        request.setVerified(true);
        request.setStatus(SupervisorRequestStatus.VERIFIED);
        request.setVerifiedAt(LocalDateTime.now());

        return requestMapper.toResponse(requestRepository.save(request));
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

    private String generateOtp() {
        int otp = 100000 + new Random().nextInt(900000);
        return String.valueOf(otp);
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

    private boolean canManageAllRequests(User currentUser) {
        return currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.COORDINATOR;
    }
}
