package com.eternia.iwmsBackend.supervisor;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.company.CompanyRegistrationService;
import com.eternia.iwmsBackend.report.CertificationStatus;
import com.eternia.iwmsBackend.report.InternshipReport;
import com.eternia.iwmsBackend.report.InternshipReportRepository;
import com.eternia.iwmsBackend.report.ReportStatus;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorRequestMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SupervisorCertificationUseCaseTest {

    private SupervisorRequestRepository requestRepository;
    private SupervisorRequestMapper requestMapper;
    private CompanyRegistrationService companyRegistrationService;
    private InternshipReportRepository reportRepository;
    private SupervisorRequestService supervisorRequestService;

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
    }

    @Test
    void getAccessContextWithVerifiedTokenReturnsSupervisorCertificationContext() {
        SupervisorRequest request = verifiedRequest();
        InternshipReport report = pendingReport();

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));

        SupervisorAccessContextResponse response = supervisorRequestService.getAccessContext("token-123");

        assertEquals(1L, response.getRequestId());
        assertEquals(10L, response.getStudentId());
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
    void getAccessContextRejectsBlankToken() {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext(" ")
        );

        assertEquals("Access token is required", exception.getMessage());

        verifyNoInteractions(requestRepository);
        verifyNoInteractions(reportRepository);
    }

    @Test
    void getAccessContextRejectsInvalidToken() {
        when(requestRepository.findByAccessToken("bad-token")).thenReturn(Optional.empty());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("bad-token")
        );

        assertEquals("Invalid access token", exception.getMessage());

        verify(requestRepository).findByAccessToken("bad-token");
        verifyNoInteractions(reportRepository);
    }

    @Test
    void getAccessContextRejectsUnverifiedToken() {
        SupervisorRequest request = approvedButUnverifiedRequest();

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("token-123")
        );

        assertEquals("OTP verification is required", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
    }

    @Test
    void getAccessContextRejectsUsedToken() {
        SupervisorRequest request = verifiedRequest();
        request.setAccessUsed(true);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("token-123")
        );

        assertEquals("This access token has already been used", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
    }

    @Test
    void getAccessContextRejectsExpiredTokenAndMarksRequestExpired() {
        SupervisorRequest request = verifiedRequest();
        request.setTokenExpiresAt(LocalDateTime.now().minusMinutes(1));
        InternshipReport report = pendingReport();

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("token-123")
        );

        assertEquals("Access token has expired", exception.getMessage());
        assertEquals(SupervisorRequestStatus.EXPIRED, request.getStatus());
        assertTrue(request.getStatusHistory().contains("Access token expired before certification"));
        assertTrue(report.getStatusHistory().contains("Supervisor request expired before certification"));

        verify(requestRepository).save(request);
        verify(reportRepository).save(report);
    }

    @Test
    void getAccessContextRejectsRequestWithoutLinkedReport() {
        SupervisorRequest request = verifiedRequest();
        request.setReportId(null);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("token-123")
        );

        assertEquals("Supervisor request is not linked to an internship report", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
    }

    @Test
    void getAccessContextRejectsMissingLinkedReport() {
        SupervisorRequest request = verifiedRequest();

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(reportRepository.findById(100L)).thenReturn(Optional.empty());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.getAccessContext("token-123")
        );

        assertEquals("Linked internship report not found", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verify(reportRepository).findById(100L);
    }

    @Test
    void submitCertificationRejectsMissingEvaluationBeforeTokenLookup() {
        CertificationSubmissionRequest submission = new CertificationSubmissionRequest(
                " ",
                "Good performance",
                "Mentor Signature"
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.submitCertification("token-123", submission)
        );

        assertEquals("Evaluation is required", exception.getMessage());

        verifyNoInteractions(requestRepository);
        verifyNoInteractions(reportRepository);
    }

    @Test
    void submitCertificationRejectsMissingSignatureBeforeTokenLookup() {
        CertificationSubmissionRequest submission = new CertificationSubmissionRequest(
                "Student successfully completed the internship.",
                "Good performance",
                " "
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.submitCertification("token-123", submission)
        );

        assertEquals("Signature is required", exception.getMessage());

        verifyNoInteractions(requestRepository);
        verifyNoInteractions(reportRepository);
    }

    @Test
    void submitCertificationWithVerifiedTokenCertifiesReportAndCompletesRequest() {
        SupervisorRequest request = verifiedRequest();
        InternshipReport report = pendingReport();

        CertificationSubmissionRequest submission = new CertificationSubmissionRequest(
                " Student successfully completed the internship. ",
                " Strong technical performance. ",
                " Mentor Signature "
        );

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SupervisorAccessContextResponse response = supervisorRequestService.submitCertification("token-123", submission);

        assertEquals(1L, response.getRequestId());
        assertEquals(10L, response.getStudentId());
        assertEquals(100L, response.getReportId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals("mentor@aselsan.com", response.getSupervisorEmail());
        assertEquals("CERTIFIED", response.getReportStatus());
        assertEquals("CERTIFIED", response.getCertificationStatus());

        assertEquals("Student successfully completed the internship.", report.getSupervisorEvaluation());
        assertEquals("Student successfully completed the internship.", report.getInternshipResultSummary());
        assertEquals("Strong technical performance.", report.getSupervisorComment());
        assertEquals("Strong technical performance.", report.getSupervisorComments());
        assertEquals("Mentor Signature", report.getSupervisorSignature());
        assertEquals(CertificationStatus.CERTIFIED, report.getCertificationStatus());
        assertEquals(ReportStatus.CERTIFIED, report.getStatus());
        assertEquals("mentor@aselsan.com", report.getCertifiedByEmail());
        assertEquals("E_SIGNATURE", report.getCertificationMethod());
        assertNotNull(report.getCertificationSubmittedAt());
        assertNotNull(report.getCertifiedAt());
        assertTrue(report.getStatusHistory().contains("Supervisor certification submitted and report moved to assessment queue"));

        assertTrue(request.getAccessUsed());
        assertNotNull(request.getAccessUsedAt());
        assertEquals(SupervisorRequestStatus.COMPLETED, request.getStatus());
        assertTrue(request.getStatusHistory().contains("Supervisor certification submitted"));

        verify(reportRepository).save(report);
        verify(requestRepository).save(request);
    }

    @Test
    void submitCertificationAllowsNullCommentsAndStoresNullCommentFields() {
        SupervisorRequest request = verifiedRequest();
        InternshipReport report = pendingReport();

        CertificationSubmissionRequest submission = new CertificationSubmissionRequest(
                "Student completed all tasks.",
                null,
                "Mentor Signature"
        );

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(requestRepository.save(any(SupervisorRequest.class))).thenAnswer(invocation -> invocation.getArgument(0));

        supervisorRequestService.submitCertification("token-123", submission);

        assertEquals("Student completed all tasks.", report.getSupervisorEvaluation());
        assertNull(report.getSupervisorComment());
        assertNull(report.getSupervisorComments());
        assertEquals(ReportStatus.CERTIFIED, report.getStatus());
        assertEquals(CertificationStatus.CERTIFIED, report.getCertificationStatus());

        verify(reportRepository).save(report);
        verify(requestRepository).save(request);
    }

    @Test
    void submitCertificationRejectsUnverifiedToken() {
        SupervisorRequest request = approvedButUnverifiedRequest();

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.submitCertification(
                        "token-123",
                        validSubmission()
                )
        );

        assertEquals("OTP verification is required", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void submitCertificationRejectsAlreadyUsedToken() {
        SupervisorRequest request = verifiedRequest();
        request.setAccessUsed(true);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.submitCertification(
                        "token-123",
                        validSubmission()
                )
        );

        assertEquals("This access token has already been used", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
        verify(requestRepository, never()).save(any(SupervisorRequest.class));
    }

    @Test
    void submitCertificationRejectsNonVerifiedStatusEvenIfVerifiedFlagIsTrue() {
        SupervisorRequest request = verifiedRequest();
        request.setStatus(SupervisorRequestStatus.APPROVED);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.submitCertification(
                        "token-123",
                        validSubmission()
                )
        );

        assertEquals("Supervisor access is not active", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verifyNoInteractions(reportRepository);
    }

    @Test
    void submitCertificationRejectsApprovedFinalizedReport() {
        assertFinalizedReportRejected(ReportStatus.APPROVED);
    }

    @Test
    void submitCertificationRejectsRejectedFinalizedReport() {
        assertFinalizedReportRejected(ReportStatus.REJECTED);
    }

    private void assertFinalizedReportRejected(ReportStatus finalStatus) {
        SupervisorRequest request = verifiedRequest();
        InternshipReport report = pendingReport();
        report.setStatus(finalStatus);

        when(requestRepository.findByAccessToken("token-123")).thenReturn(Optional.of(request));
        when(reportRepository.findById(100L)).thenReturn(Optional.of(report));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> supervisorRequestService.submitCertification(
                        "token-123",
                        validSubmission()
                )
        );

        assertEquals("Internship report is already finalized", exception.getMessage());

        verify(requestRepository).findByAccessToken("token-123");
        verify(reportRepository).findById(100L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
        verify(requestRepository, never()).save(any(SupervisorRequest.class));

        reset(requestRepository, reportRepository);
    }

    private CertificationSubmissionRequest validSubmission() {
        return new CertificationSubmissionRequest(
                "Student successfully completed the internship.",
                "Strong technical performance.",
                "Mentor Signature"
        );
    }

    private SupervisorRequest approvedButUnverifiedRequest() {
        SupervisorRequest request = baseRequest();
        request.setStatus(SupervisorRequestStatus.APPROVED);
        request.setVerified(false);
        request.setAccessUsed(false);
        return request;
    }

    private SupervisorRequest verifiedRequest() {
        SupervisorRequest request = baseRequest();
        request.setStatus(SupervisorRequestStatus.VERIFIED);
        request.setVerified(true);
        request.setVerifiedAt(LocalDateTime.now().minusHours(1));
        request.setAccessUsed(false);
        request.setStatusHistory(
                request.getStatusHistory()
                        + "\n2026-05-19T12:00:00 - Supervisor verified token and OTP"
        );
        return request;
    }

    private SupervisorRequest baseRequest() {
        SupervisorRequest request = new SupervisorRequest();
        request.setId(1L);
        request.setStudentId(10L);
        request.setReportId(100L);
        request.setCompanyName("ASELSAN");
        request.setSupervisorEmail("mentor@aselsan.com");
        request.setAccessToken("token-123");
        request.setOtpCode("123456");
        request.setAccessUsed(false);
        request.setCreatedAt(LocalDateTime.of(2026, 5, 19, 10, 0));
        request.setTokenExpiresAt(LocalDateTime.now().plusHours(72));
        request.setStatusHistory("2026-05-19T10:00:00 - Request approved and token issued");
        return request;
    }

    private InternshipReport pendingReport() {
        InternshipReport report = new InternshipReport();
        report.setId(100L);
        report.setStudentId(10L);
        report.setCompanyName("ASELSAN");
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
        report.setStatusHistory("2026-05-19T11:00:00 - Report submitted and waiting for supervisor certification");
        return report;
    }
}
