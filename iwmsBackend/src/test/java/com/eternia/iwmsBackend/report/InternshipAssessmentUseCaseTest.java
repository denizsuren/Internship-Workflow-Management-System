package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.ReportAssessmentRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import com.eternia.iwmsBackend.semester.InternshipSemesterRepository;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InternshipAssessmentUseCaseTest {

    private InternshipReportRepository reportRepository;
    private InternshipSemesterRepository semesterRepository;
    private InternshipReportService reportService;

    private User student;
    private User coordinator;
    private User admin;

    @BeforeEach
    void setUp() {
        reportRepository = mock(InternshipReportRepository.class);
        semesterRepository = mock(InternshipSemesterRepository.class);
        reportService = new InternshipReportService(reportRepository, semesterRepository);

        student = new User(10L, "Student User", "student@iwms.local", "secret", Role.STUDENT, true);
        coordinator = new User(20L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);
        admin = new User(30L, "Admin User", "admin@iwms.local", "secret", Role.ADMIN, true);
    }

    @Test
    void coordinatorCanViewOnlyReportsReadyForAssessment() {
        InternshipReport draft = report(1L, ReportStatus.DRAFT, CertificationStatus.NOT_REQUESTED);
        InternshipReport pendingNotCertified = report(2L, ReportStatus.PENDING, CertificationStatus.PENDING);
        InternshipReport certifiedStatus = report(3L, ReportStatus.CERTIFIED, CertificationStatus.CERTIFIED);
        InternshipReport pendingCertified = report(4L, ReportStatus.PENDING, CertificationStatus.CERTIFIED);
        InternshipReport approved = report(5L, ReportStatus.APPROVED, CertificationStatus.CERTIFIED);
        InternshipReport rejected = report(6L, ReportStatus.REJECTED, CertificationStatus.CERTIFIED);

        when(reportRepository.findAll()).thenReturn(List.of(
                draft,
                pendingNotCertified,
                certifiedStatus,
                pendingCertified,
                approved,
                rejected
        ));

        List<ReportResponse> responses = reportService.getPendingAssessments(coordinator);

        assertEquals(2, responses.size());
        assertEquals(3L, responses.get(0).getId());
        assertEquals("CERTIFIED", responses.get(0).getStatus());
        assertEquals("CERTIFIED", responses.get(0).getCertificationStatus());

        assertEquals(4L, responses.get(1).getId());
        assertEquals("PENDING", responses.get(1).getStatus());
        assertEquals("CERTIFIED", responses.get(1).getCertificationStatus());

        verify(reportRepository).findAll();
    }

    @Test
    void adminCanViewReportsReadyForAssessment() {
        InternshipReport certified = report(1L, ReportStatus.CERTIFIED, CertificationStatus.CERTIFIED);

        when(reportRepository.findAll()).thenReturn(List.of(certified));

        List<ReportResponse> responses = reportService.getPendingAssessments(admin);

        assertEquals(1, responses.size());
        assertEquals(1L, responses.get(0).getId());
        assertEquals("CERTIFIED", responses.get(0).getStatus());

        verify(reportRepository).findAll();
    }

    @Test
    void studentCannotViewPendingAssessments() {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.getPendingAssessments(student)
        );

        assertEquals("Only coordinator or admin can view pending assessments", exception.getMessage());

        verifyNoInteractions(reportRepository);
    }

    @Test
    void coordinatorCanApproveCertifiedReportWithFeedback() {
        InternshipReport certified = report(1L, ReportStatus.CERTIFIED, CertificationStatus.CERTIFIED);
        ReportAssessmentRequest request = assessmentRequest(" approved ", " Strong report and complete certification. ");

        when(reportRepository.findById(1L)).thenReturn(Optional.of(certified));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReportResponse response = reportService.assessReport(1L, request, coordinator);

        assertEquals(1L, response.getId());
        assertEquals("APPROVED", response.getStatus());
        assertEquals("CERTIFIED", response.getCertificationStatus());
        assertEquals("Strong report and complete certification.", response.getCoordinatorFeedback());
        assertEquals(coordinator.getEmail(), response.getAssessedByEmail());
        assertNotNull(response.getAssessedAt());
        assertTrue(response.getStatusHistory().contains("Coordinator assessment completed with decision APPROVED"));

        assertEquals(ReportStatus.APPROVED, certified.getStatus());
        assertEquals("Strong report and complete certification.", certified.getCoordinatorFeedback());
        assertEquals(coordinator.getEmail(), certified.getAssessedByEmail());
        assertNotNull(certified.getAssessedAt());

        verify(reportRepository).findById(1L);
        verify(reportRepository).save(certified);
    }

    @Test
    void adminCanRejectPendingButCertifiedReportWithFeedback() {
        InternshipReport pendingCertified = report(1L, ReportStatus.PENDING, CertificationStatus.CERTIFIED);
        ReportAssessmentRequest request = assessmentRequest(" rejected ", " Missing required assessment evidence. ");

        when(reportRepository.findById(1L)).thenReturn(Optional.of(pendingCertified));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReportResponse response = reportService.assessReport(1L, request, admin);

        assertEquals("REJECTED", response.getStatus());
        assertEquals("CERTIFIED", response.getCertificationStatus());
        assertEquals("Missing required assessment evidence.", response.getCoordinatorFeedback());
        assertEquals(admin.getEmail(), response.getAssessedByEmail());
        assertNotNull(response.getAssessedAt());
        assertTrue(response.getStatusHistory().contains("Coordinator assessment completed with decision REJECTED"));

        assertEquals(ReportStatus.REJECTED, pendingCertified.getStatus());

        verify(reportRepository).findById(1L);
        verify(reportRepository).save(pendingCertified);
    }

    @Test
    void studentCannotAssessReport() {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.assessReport(1L, assessmentRequest("APPROVED", "Looks good"), student)
        );

        assertEquals("Only coordinator or admin can assess internship reports", exception.getMessage());

        verifyNoInteractions(reportRepository);
    }

    @Test
    void assessReportRejectsUnknownReportId() {
        when(reportRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> reportService.assessReport(404L, assessmentRequest("APPROVED", "Looks good"), coordinator)
        );

        assertEquals("Report not found", exception.getMessage());

        verify(reportRepository).findById(404L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void assessReportRejectsReportThatIsNotReadyForAssessment() {
        InternshipReport pendingNotCertified = report(1L, ReportStatus.PENDING, CertificationStatus.PENDING);

        when(reportRepository.findById(1L)).thenReturn(Optional.of(pendingNotCertified));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.assessReport(1L, assessmentRequest("APPROVED", "Looks good"), coordinator)
        );

        assertEquals("Only certified internship reports are ready for assessment", exception.getMessage());

        verify(reportRepository).findById(1L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void assessReportRejectsDraftReport() {
        InternshipReport draft = report(1L, ReportStatus.DRAFT, CertificationStatus.NOT_REQUESTED);

        when(reportRepository.findById(1L)).thenReturn(Optional.of(draft));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.assessReport(1L, assessmentRequest("APPROVED", "Looks good"), coordinator)
        );

        assertEquals("Only certified internship reports are ready for assessment", exception.getMessage());

        verify(reportRepository).findById(1L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void assessReportRejectsMissingDecision() {
        InternshipReport certified = report(1L, ReportStatus.CERTIFIED, CertificationStatus.CERTIFIED);

        when(reportRepository.findById(1L)).thenReturn(Optional.of(certified));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.assessReport(1L, assessmentRequest(" ", "Feedback exists"), coordinator)
        );

        assertEquals("Assessment decision is required", exception.getMessage());

        verify(reportRepository).findById(1L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void assessReportRejectsMissingFeedback() {
        InternshipReport certified = report(1L, ReportStatus.CERTIFIED, CertificationStatus.CERTIFIED);

        when(reportRepository.findById(1L)).thenReturn(Optional.of(certified));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.assessReport(1L, assessmentRequest("APPROVED", " "), coordinator)
        );

        assertEquals("Assessment feedback is required", exception.getMessage());

        verify(reportRepository).findById(1L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void assessReportRejectsInvalidDecision() {
        InternshipReport certified = report(1L, ReportStatus.CERTIFIED, CertificationStatus.CERTIFIED);

        when(reportRepository.findById(1L)).thenReturn(Optional.of(certified));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.assessReport(1L, assessmentRequest("REVISION_REQUIRED", "Needs fixes"), coordinator)
        );

        assertEquals("Assessment decision must be APPROVED or REJECTED", exception.getMessage());

        verify(reportRepository).findById(1L);
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    private ReportAssessmentRequest assessmentRequest(String decision, String feedback) {
        ReportAssessmentRequest request = new ReportAssessmentRequest();
        request.setDecision(decision);
        request.setFeedback(feedback);
        return request;
    }

    private InternshipReport report(Long id, ReportStatus status, CertificationStatus certificationStatus) {
        InternshipReport report = new InternshipReport();
        report.setId(id);
        report.setStudentId(10L);
        report.setCompanyName("ASELSAN");
        report.setStartDate(LocalDate.of(2025, 7, 1));
        report.setEndDate(LocalDate.of(2025, 7, 30));
        report.setAttendanceRate(100);
        report.setReportFileName("signed_report.pdf");
        report.setReportFileData("%PDF-1.4\nsample".getBytes());
        report.setReportFileContentType("application/pdf");
        report.setReportFileSize((long) report.getReportFileData().length);
        report.setSubmitted(status != ReportStatus.DRAFT);
        report.setStatus(status);
        report.setCertificationStatus(certificationStatus);
        report.setCertifiedByEmail(
                certificationStatus == CertificationStatus.CERTIFIED
                        ? "mentor@aselsan.com"
                        : null
        );
        report.setSupervisorEvaluation(
                certificationStatus == CertificationStatus.CERTIFIED
                        ? "Student successfully completed the internship."
                        : null
        );
        report.setSupervisorSignature(
                certificationStatus == CertificationStatus.CERTIFIED
                        ? "Mentor Signature"
                        : null
        );
        report.setCertificationMethod(
                certificationStatus == CertificationStatus.CERTIFIED
                        ? "E_SIGNATURE"
                        : null
        );
        report.setStatusHistory("2026-05-19T10:00:00 - Report draft created");
        return report;
    }
}
