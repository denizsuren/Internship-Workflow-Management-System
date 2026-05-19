package com.eternia.iwmsBackend.supervisor;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.company.CompanyRegistrationService;
import com.eternia.iwmsBackend.report.CertificationStatus;
import com.eternia.iwmsBackend.report.InternshipReport;
import com.eternia.iwmsBackend.report.InternshipReportRepository;
import com.eternia.iwmsBackend.report.ReportStatus;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorApprovalResponse;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorRequestMapper;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorRequestResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SupervisorRequestUseCaseTest {

    private SupervisorRequestRepository requestRepository;
    private SupervisorRequestMapper requestMapper;
    private CompanyRegistrationService companyRegistrationService;
    private InternshipReportRepository reportRepository;
    private SupervisorRequestService supervisorRequestService;

    private User student;
    private User otherStudent;
    private User coordinator;
    private User admin;

    @BeforeEach
    void setUp() {
        requestRepository = mock(SupervisorRequestRepository.class);
        requestMapper = new SupervisorRequestMapper();
        companyRegistrationService = mock(CompanyRegistrationService.class);
        reportRepository = mock(InternshipReportRepository.class);

        supervisorRequestService = new SupervisorRequestService(
                requestRepository,
                requestMapper,
                companyRegistrationService,
                reportRepository
        );

        student = new User(10L, "Student User", "student@iwms.local", "secret", Role.STUDENT, true);
        otherStudent = new User(20L, "Other Student", "other@iwms.local", "secret", Role.STUDENT, true);
        coordinator = new User(30L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);
        admin = new User(40L, "Admin User", "admin@iwms.local", "secret", Role.ADMIN, true);
    }

    @Test
    void createRequestWithApprovedCompanyDomainCreatesPendingSupervisorRequestForLatestSubmittedReport() {
        InternshipReport latestSubmittedReport = pendingReport(100L, student.getId(), "ASELSAN");

        SupervisorRequest request = new SupervisorRequest();
        request.setSupervisorEmail("mentor@aselsan.com");

        when(companyRegistrationService.isApprovedDomain("aselsan.com")).thenReturn(true);
        when(reportRepository.findTopByStudentIdAndStatusOrderByCreatedAtDesc(student.getId(), ReportStatus.PENDING))
                .thenReturn(Optional.of(latestSubmittedReport));
        when(requestRepository.existsByReportIdAndStatusIn(eq(100L), anyCollection())).thenReturn(false);
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> {
            SupervisorRequest saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SupervisorRequestResponse response = supervisorRequestService.createRequest(request, student);

        assertEquals(1L, response.getId());
        assertEquals(student.getId(), response.getStudentId());
        assertEquals(100L, response.getReportId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals("mentor@aselsan.com", response.getSupervisorEmail());
        assertEquals(SupervisorRequestStatus.PENDING, response.getStatus());
        assertFalse(response.getVerified());
        assertNotNull(response.getStatusHistory());
        assertTrue(response.getStatusHistory().contains("Supervisor request created"));

        verify(companyRegistrationService).isApprovedDomain("aselsan.com");
        verify(reportRepository).findTopByStudentIdAndStatusOrderByCreatedAtDesc(student.getId(), ReportStatus.PENDING);
        verify(requestRepository).existsByReportIdAndStatusIn(eq(100L), anyCollection());
        verify(requestRepository).save(request);
        verify(reportRepository).save(latestSubmittedReport);
        assertTrue(latestSubmittedReport.getStatusHistory().contains("Supervisor request created for mentor@aselsan.com"));
    }

    @Test
    void createRequestRejectsPublicEmailDomain() {
        SupervisorRequest request = new SupervisorRequest();
        request.setSupervisorEmail("mentor@gmail.com");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.createRequest(request, student)
        );

        assertEquals("Public email domains are not allowed", exception.getMessage());

        verifyNoInteractions(companyRegistrationService);
        verifyNoInteractions(reportRepository);
        verifyNoInteractions(requestRepository);
    }

    @Test
    void createRequestRejectsInvalidEmailFormat() {
        SupervisorRequest request = new SupervisorRequest();
        request.setSupervisorEmail("not-an-email");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.createRequest(request, student)
        );

        assertEquals("Supervisor email is invalid", exception.getMessage());

        verifyNoInteractions(companyRegistrationService);
        verifyNoInteractions(reportRepository);
        verifyNoInteractions(requestRepository);
    }

    @Test
    void createRequestRejectsUnapprovedCompanyDomain() {
        SupervisorRequest request = new SupervisorRequest();
        request.setSupervisorEmail("mentor@unknown-company.com");

        when(companyRegistrationService.isApprovedDomain("unknown-company.com")).thenReturn(false);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.createRequest(request, student)
        );

        assertEquals("Supervisor email domain must belong to an approved company", exception.getMessage());

        verify(companyRegistrationService).isApprovedDomain("unknown-company.com");
        verifyNoInteractions(reportRepository);
        verifyNoMoreInteractions(requestRepository);
    }

    @Test
    void createRequestRequiresSubmittedPendingReportBeforeSupervisorRequest() {
        SupervisorRequest request = new SupervisorRequest();
        request.setSupervisorEmail("mentor@aselsan.com");

        when(companyRegistrationService.isApprovedDomain("aselsan.com")).thenReturn(true);
        when(reportRepository.findTopByStudentIdAndStatusOrderByCreatedAtDesc(student.getId(), ReportStatus.PENDING))
                .thenReturn(Optional.empty());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.createRequest(request, student)
        );

        assertEquals("Submit your internship report before creating a supervisor request", exception.getMessage());

        verify(companyRegistrationService).isApprovedDomain("aselsan.com");
        verify(reportRepository).findTopByStudentIdAndStatusOrderByCreatedAtDesc(student.getId(), ReportStatus.PENDING);
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void createRequestRejectsActiveRequestForLatestSubmittedReport() {
        InternshipReport latestSubmittedReport = pendingReport(100L, student.getId(), "ASELSAN");

        SupervisorRequest request = new SupervisorRequest();
        request.setSupervisorEmail("mentor@aselsan.com");

        when(companyRegistrationService.isApprovedDomain("aselsan.com")).thenReturn(true);
        when(reportRepository.findTopByStudentIdAndStatusOrderByCreatedAtDesc(student.getId(), ReportStatus.PENDING))
                .thenReturn(Optional.of(latestSubmittedReport));
        when(requestRepository.existsByReportIdAndStatusIn(eq(100L), anyCollection())).thenReturn(true);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.createRequest(request, student)
        );

        assertEquals("An active supervisor request already exists for the latest submitted report", exception.getMessage());

        verify(requestRepository).existsByReportIdAndStatusIn(eq(100L), anyCollection());
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void getAllRequestsReturnsOnlyCurrentStudentRequestsForStudentRole() {
        SupervisorRequest ownRequest = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");

        when(requestRepository.findAllByStudentId(student.getId())).thenReturn(List.of(ownRequest));

        List<SupervisorRequestResponse> responses = supervisorRequestService.getAllRequests(student);

        assertEquals(1, responses.size());
        assertEquals(student.getId(), responses.get(0).getStudentId());
        assertEquals(SupervisorRequestStatus.PENDING, responses.get(0).getStatus());

        verify(requestRepository).findAllByStudentId(student.getId());
        verify(requestRepository, never()).findAll();
    }

    @Test
    void getAllRequestsReturnsAllRequestsForCoordinatorAndAdmin() {
        SupervisorRequest first = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        SupervisorRequest second = pendingRequest(2L, otherStudent.getId(), 200L, "mentor@havelsan.com");

        when(requestRepository.findAll()).thenReturn(List.of(first, second));

        List<SupervisorRequestResponse> coordinatorResponses = supervisorRequestService.getAllRequests(coordinator);
        List<SupervisorRequestResponse> adminResponses = supervisorRequestService.getAllRequests(admin);

        assertEquals(2, coordinatorResponses.size());
        assertEquals(2, adminResponses.size());

        verify(requestRepository, times(2)).findAll();
        verify(requestRepository, never()).findAllByStudentId(any());
    }

    @Test
    void studentCannotOpenAnotherStudentsSupervisorRequest() {
        when(requestRepository.findByIdAndStudentId(99L, student.getId())).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> supervisorRequestService.getRequestById(99L, student)
        );

        assertEquals("Supervisor request not found", exception.getMessage());

        verify(requestRepository).findByIdAndStudentId(99L, student.getId());
        verify(requestRepository, never()).findById(99L);
    }

    @Test
    void approveRequestGeneratesTokenOtpExpiryAndUpdatesReportHistory() {
        SupervisorRequest request = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SupervisorApprovalResponse response = supervisorRequestService.approveRequest(1L);

        assertEquals(1L, response.getId());
        assertEquals(student.getId(), response.getStudentId());
        assertEquals(100L, response.getReportId());
        assertEquals("mentor@aselsan.com", response.getSupervisorEmail());
        assertEquals(SupervisorRequestStatus.APPROVED, response.getStatus());
        assertFalse(response.getVerified());
        assertNotNull(response.getAccessToken());
        assertNotNull(response.getOtpCode());
        assertTrue(response.getOtpCode().matches("\\d{6}"));

        assertEquals(SupervisorRequestStatus.APPROVED, request.getStatus());
        assertNotNull(request.getAccessToken());
        assertNotNull(request.getOtpCode());
        assertFalse(request.getVerified());
        assertFalse(request.getAccessUsed());
        assertNotNull(request.getTokenExpiresAt());
        assertTrue(request.getTokenExpiresAt().isAfter(LocalDateTime.now()));
        assertTrue(request.getStatusHistory().contains("Request approved and token issued"));
        assertTrue(report.getStatusHistory().contains("Supervisor request approved and token issued"));

        verify(requestRepository).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void approveRequestRejectsRejectedVerifiedAndCompletedRequests() {
        assertApproveRejectedStatus(SupervisorRequestStatus.REJECTED, "Rejected request cannot be approved");
        assertApproveRejectedStatus(SupervisorRequestStatus.VERIFIED, "Already verified request cannot be approved again");
        assertApproveRejectedStatus(SupervisorRequestStatus.COMPLETED, "Completed request cannot be approved again");
    }

    @Test
    void rejectRequestMovesPendingRequestToRejectedAndUpdatesReportHistory() {
        SupervisorRequest request = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SupervisorRequestResponse response = supervisorRequestService.rejectRequest(1L);

        assertEquals(SupervisorRequestStatus.REJECTED, response.getStatus());
        assertEquals(SupervisorRequestStatus.REJECTED, request.getStatus());
        assertTrue(request.getStatusHistory().contains("Request rejected by coordinator"));
        assertTrue(report.getStatusHistory().contains("Supervisor request rejected by coordinator"));

        verify(requestRepository).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void rejectRequestRejectsVerifiedAndCompletedRequests() {
        assertRejectRejectedStatus(SupervisorRequestStatus.VERIFIED, "Verified request cannot be rejected");
        assertRejectRejectedStatus(SupervisorRequestStatus.COMPLETED, "Completed request cannot be rejected");
    }

    @Test
    void deleteRequestCancelsPendingRequestForOwnerStudent() {
        SupervisorRequest request = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        request.setAccessToken("token-123");
        request.setOtpCode("123456");
        request.setTokenExpiresAt(LocalDateTime.now().plusHours(72));

        when(requestRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        supervisorRequestService.deleteRequest(1L, student);

        assertEquals(SupervisorRequestStatus.REJECTED, request.getStatus());
        assertNull(request.getAccessToken());
        assertNull(request.getOtpCode());
        assertFalse(request.getVerified());
        assertFalse(request.getAccessUsed());
        assertNull(request.getTokenExpiresAt());
        assertTrue(request.getStatusHistory().contains("Request canceled by student"));
        assertTrue(report.getStatusHistory().contains("Supervisor request canceled by student"));

        verify(requestRepository).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void verifyAccessWithCorrectTokenAndOtpMarksRequestVerifiedAndUpdatesReportHistory() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SupervisorRequestResponse response = supervisorRequestService.verifyAccess(
                new VerifyAccessRequest("token-123", "123456")
        );

        assertEquals(SupervisorRequestStatus.VERIFIED, response.getStatus());
        assertTrue(response.getVerified());
        assertNotNull(response.getVerifiedAt());

        assertEquals(SupervisorRequestStatus.VERIFIED, request.getStatus());
        assertTrue(request.getVerified());
        assertNotNull(request.getVerifiedAt());
        assertTrue(request.getStatusHistory().contains("Supervisor verified token and OTP"));
        assertTrue(report.getStatusHistory().contains("Supervisor verified token and OTP"));

        verify(requestRepository).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void verifyAccessRejectsMissingTokenOrOtp() {
        BadRequestException missingToken = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("", "123456"))
        );
        assertEquals("Access token is required", missingToken.getMessage());

        BadRequestException missingOtp = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("token-123", ""))
        );
        assertEquals("OTP code is required", missingOtp.getMessage());

        verifyNoMoreInteractions(requestRepository);
    }

    @Test
    void verifyAccessRejectsInvalidAccessToken() {
        when(requestRepository.findByAccessToken("bad-token")).thenReturn(Optional.empty());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("bad-token", "123456"))
        );

        assertEquals("Invalid access token", exception.getMessage());

        verify(requestRepository).findByAccessToken("bad-token");
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void verifyAccessRejectsWrongOtpAndRecordsFailedAttempt() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("token-123", "000000"))
        );

        assertEquals("Invalid OTP code. Remaining attempts: 2", exception.getMessage());

        assertEquals(SupervisorRequestStatus.APPROVED, request.getStatus());
        assertFalse(request.getVerified());
        assertEquals(1, request.getFailedOtpAttempts());
        assertNull(request.getOtpLockedUntil());
        assertTrue(request.getStatusHistory().contains("Failed OTP verification attempt 1/3"));

        verify(requestRepository).findByAccessToken("token-123");
        verify(requestRepository).save(request);
    }


    @Test
    void verifyAccessLocksOtpAfterThreeFailedAttempts() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setFailedOtpAttempts(2);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("token-123", "000000"))
        );

        assertEquals(
                "Invalid OTP code. OTP verification is temporarily locked after too many failed attempts.",
                exception.getMessage()
        );

        assertEquals(SupervisorRequestStatus.APPROVED, request.getStatus());
        assertFalse(request.getVerified());
        assertEquals(3, request.getFailedOtpAttempts());
        assertNotNull(request.getOtpLockedUntil());
        assertTrue(request.getOtpLockedUntil().isAfter(LocalDateTime.now()));
        assertTrue(request.getStatusHistory().contains("Failed OTP verification attempt 3/3"));
        assertTrue(request.getStatusHistory().contains("OTP verification locked until"));

        verify(requestRepository).findByAccessToken("token-123");
        verify(requestRepository).save(request);
    }

    @Test
    void verifyAccessRejectsTemporarilyLockedOtpWithoutIncrementingAttempts() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setFailedOtpAttempts(3);
        request.setOtpLockedUntil(LocalDateTime.now().plusMinutes(10));

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("token-123", "123456"))
        );

        assertEquals("OTP verification is temporarily locked. Try again later.", exception.getMessage());
        assertEquals(3, request.getFailedOtpAttempts());
        assertFalse(request.getVerified());

        verify(requestRepository).findByAccessToken("token-123");
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void verifyAccessResetsFailedOtpAttemptsAfterSuccessfulVerification() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setFailedOtpAttempts(2);
        request.setOtpLockedUntil(LocalDateTime.now().minusMinutes(1));

        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SupervisorRequestResponse response = supervisorRequestService.verifyAccess(
                new VerifyAccessRequest("token-123", "123456")
        );

        assertEquals(SupervisorRequestStatus.VERIFIED, response.getStatus());
        assertTrue(response.getVerified());
        assertEquals(0, request.getFailedOtpAttempts());
        assertNull(request.getOtpLockedUntil());
        assertTrue(request.getStatusHistory().contains("OTP verification lockout expired"));
        assertTrue(request.getStatusHistory().contains("Supervisor verified token and OTP"));

        verify(requestRepository, times(2)).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void verifyAccessRejectsExpiredTokenAndMarksRequestExpired() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setTokenExpiresAt(LocalDateTime.now().minusMinutes(1));

        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("token-123", "123456"))
        );

        assertEquals("Access token has expired", exception.getMessage());
        assertEquals(SupervisorRequestStatus.EXPIRED, request.getStatus());
        assertTrue(request.getStatusHistory().contains("Access token expired before certification"));
        assertTrue(report.getStatusHistory().contains("Supervisor request expired before certification"));

        verify(requestRepository).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void verifyAccessRejectsAlreadyUsedToken() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setAccessUsed(true);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.verifyAccess(new VerifyAccessRequest("token-123", "123456"))
        );

        assertEquals("This access token has already been used", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void getAccessContextRequiresVerifiedActiveUnusedToken() {
        SupervisorRequest request = verifiedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        InternshipReport report = pendingReport(100L, student.getId(), "ASELSAN");

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));

        SupervisorAccessContextResponse response = supervisorRequestService.getAccessContext("token-123");

        assertEquals(1L, response.getRequestId());
        assertEquals(student.getId(), response.getStudentId());
        assertEquals(100L, response.getReportId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals("mentor@aselsan.com", response.getSupervisorEmail());
        assertEquals("PENDING", response.getReportStatus());
        assertEquals("PENDING", response.getCertificationStatus());
        assertNotNull(response.getTokenExpiresAt());

        verify(requestRepository).findByAccessToken("token-123");
        verify(reportRepository).findById(100L);
    }

    @Test
    void getAccessContextRejectsUnverifiedToken() {
        SupervisorRequest request = approvedRequest(1L, student.getId(), 100L, "mentor@aselsan.com");

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("token-123")
        );

        assertEquals("OTP verification is required", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
    }

    private void assertApproveRejectedStatus(SupervisorRequestStatus status, String expectedMessage) {
        SupervisorRequest request = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setStatus(status);

        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.approveRequest(1L)
        );

        assertEquals(expectedMessage, exception.getMessage());

        verify(requestRepository).findById(1L);
        verify(requestRepository, never()).save(any(SupervisorRequest.class));

        reset(requestRepository, reportRepository);
    }

    private void assertRejectRejectedStatus(SupervisorRequestStatus status, String expectedMessage) {
        SupervisorRequest request = pendingRequest(1L, student.getId(), 100L, "mentor@aselsan.com");
        request.setStatus(status);

        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.rejectRequest(1L)
        );

        assertEquals(expectedMessage, exception.getMessage());

        verify(requestRepository).findById(1L);
        verify(requestRepository, never()).save(any(SupervisorRequest.class));

        reset(requestRepository, reportRepository);
    }

    private InternshipReport pendingReport(Long id, Long studentId, String companyName) {
        InternshipReport report = new InternshipReport();
        report.setId(id);
        report.setStudentId(studentId);
        report.setCompanyName(companyName);
        report.setStartDate(LocalDate.of(2025, 7, 1));
        report.setEndDate(LocalDate.of(2025, 7, 30));
        report.setAttendanceRate(100);
        report.setReportFileName("signed_report.pdf");
        report.setReportFileData("%PDF-1.4\nsample".getBytes());
        report.setReportFileContentType("application/pdf");
        report.setReportFileSize((long) report.getReportFileData().length);
        report.setSubmitted(true);
        report.setStatus(ReportStatus.PENDING);
        report.setCertificationStatus(CertificationStatus.PENDING);
        report.setStatusHistory("2026-05-19T10:00:00 - Report submitted and waiting for supervisor certification");
        return report;
    }

    private SupervisorRequest pendingRequest(Long id, Long studentId, Long reportId, String supervisorEmail) {
        SupervisorRequest request = new SupervisorRequest();
        request.setId(id);
        request.setStudentId(studentId);
        request.setReportId(reportId);
        request.setCompanyName("ASELSAN");
        request.setSupervisorEmail(supervisorEmail);
        request.setStatus(SupervisorRequestStatus.PENDING);
        request.setVerified(false);
        request.setAccessUsed(false);
        request.setFailedOtpAttempts(0);
        request.setOtpLockedUntil(null);
        request.setCreatedAt(LocalDateTime.of(2026, 5, 19, 10, 0));
        request.setStatusHistory("2026-05-19T10:00:00 - Supervisor request created");
        return request;
    }

    private SupervisorRequest approvedRequest(Long id, Long studentId, Long reportId, String supervisorEmail) {
        SupervisorRequest request = pendingRequest(id, studentId, reportId, supervisorEmail);
        request.setStatus(SupervisorRequestStatus.APPROVED);
        request.setAccessToken("token-123");
        request.setOtpCode("123456");
        request.setVerified(false);
        request.setAccessUsed(false);
        request.setTokenExpiresAt(LocalDateTime.now().plusHours(72));
        request.setStatusHistory(request.getStatusHistory() + "\n2026-05-19T11:00:00 - Request approved and token issued");
        return request;
    }

    private SupervisorRequest verifiedRequest(Long id, Long studentId, Long reportId, String supervisorEmail) {
        SupervisorRequest request = approvedRequest(id, studentId, reportId, supervisorEmail);
        request.setStatus(SupervisorRequestStatus.VERIFIED);
        request.setVerified(true);
        request.setVerifiedAt(LocalDateTime.now());
        request.setStatusHistory(request.getStatusHistory() + "\n2026-05-19T12:00:00 - Supervisor verified token and OTP");
        return request;
    }
}
