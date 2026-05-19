package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import com.eternia.iwmsBackend.semester.InternshipSemesterRepository;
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

class StatusTrackingUseCaseTest {

    private InternshipReportRepository reportRepository;
    private InternshipSemesterRepository semesterRepository;
    private InternshipReportService reportService;

    private User student;
    private User otherStudent;
    private User coordinator;
    private User admin;

    @BeforeEach
    void setUp() {
        reportRepository = mock(InternshipReportRepository.class);
        semesterRepository = mock(InternshipSemesterRepository.class);
        reportService = new InternshipReportService(reportRepository, semesterRepository);

        student = new User(10L, "Student User", "student@iwms.local", "secret", Role.STUDENT, true);
        otherStudent = new User(20L, "Other Student", "other@iwms.local", "secret", Role.STUDENT, true);
        coordinator = new User(30L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);
        admin = new User(40L, "Admin User", "admin@iwms.local", "secret", Role.ADMIN, true);
    }

    @Test
    void studentStatusTrackingListsOnlyOwnInternshipReports() {
        InternshipReport ownDraft = report(
                1L,
                student.getId(),
                "ASELSAN",
                ReportStatus.DRAFT,
                CertificationStatus.NOT_REQUESTED,
                false,
                "2026-05-19T10:00:00 - Report draft created"
        );

        InternshipReport ownPending = report(
                2L,
                student.getId(),
                "HAVELSAN",
                ReportStatus.PENDING,
                CertificationStatus.PENDING,
                true,
                "2026-05-19T10:00:00 - Report draft created\n2026-05-19T11:00:00 - Report submitted and waiting for supervisor certification"
        );

        when(reportRepository.findAllByStudentId(student.getId())).thenReturn(List.of(ownDraft, ownPending));

        List<ReportResponse> responses = reportService.getAllReports(student);

        assertEquals(2, responses.size());
        assertTrue(responses.stream().allMatch(response -> response.getStudentId().equals(student.getId())));

        assertEquals("DRAFT", responses.get(0).getStatus());
        assertEquals("NOT_REQUESTED", responses.get(0).getCertificationStatus());
        assertFalse(responses.get(0).getSubmitted());
        assertTrue(responses.get(0).getStatusHistory().contains("Report draft created"));

        assertEquals("PENDING", responses.get(1).getStatus());
        assertEquals("PENDING", responses.get(1).getCertificationStatus());
        assertTrue(responses.get(1).getSubmitted());
        assertTrue(responses.get(1).getStatusHistory().contains("Report submitted and waiting for supervisor certification"));

        verify(reportRepository).findAllByStudentId(student.getId());
        verify(reportRepository, never()).findAll();
    }

    @Test
    void studentStatusTrackingEmptyStateReturnsEmptyListWhenNoReportExists() {
        when(reportRepository.findAllByStudentId(student.getId())).thenReturn(List.of());

        List<ReportResponse> responses = reportService.getAllReports(student);

        assertTrue(responses.isEmpty());

        verify(reportRepository).findAllByStudentId(student.getId());
        verify(reportRepository, never()).findAll();
    }

    @Test
    void studentCanOpenOwnReportStatusDetails() {
        InternshipReport ownReport = report(
                1L,
                student.getId(),
                "ASELSAN",
                ReportStatus.PENDING,
                CertificationStatus.PENDING,
                true,
                "2026-05-19T10:00:00 - Report draft created\n2026-05-19T11:00:00 - Report submitted and waiting for supervisor certification"
        );

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(ownReport));

        ReportResponse response = reportService.getReportById(1L, student);

        assertEquals(1L, response.getId());
        assertEquals(student.getId(), response.getStudentId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals("PENDING", response.getStatus());
        assertEquals("PENDING", response.getCertificationStatus());
        assertTrue(response.getSubmitted());
        assertTrue(response.getStatusHistory().contains("Report draft created"));
        assertTrue(response.getStatusHistory().contains("Report submitted and waiting for supervisor certification"));

        verify(reportRepository).findByIdAndStudentId(1L, student.getId());
        verify(reportRepository, never()).findById(1L);
    }

    @Test
    void studentCannotOpenAnotherStudentsReportStatusDetails() {
        when(reportRepository.findByIdAndStudentId(99L, student.getId())).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> reportService.getReportById(99L, student)
        );

        assertEquals("Report not found", exception.getMessage());

        verify(reportRepository).findByIdAndStudentId(99L, student.getId());
        verify(reportRepository, never()).findById(99L);
    }

    @Test
    void coordinatorCanViewAllReportStatusesReadOnly() {
        InternshipReport studentReport = report(
                1L,
                student.getId(),
                "ASELSAN",
                ReportStatus.PENDING,
                CertificationStatus.PENDING,
                true,
                "2026-05-19T11:00:00 - Report submitted and waiting for supervisor certification"
        );

        InternshipReport otherReport = report(
                2L,
                otherStudent.getId(),
                "ROKETSAN",
                ReportStatus.CERTIFIED,
                CertificationStatus.CERTIFIED,
                true,
                "2026-05-19T12:00:00 - Supervisor certification submitted and report moved to assessment queue"
        );

        when(reportRepository.findAll()).thenReturn(List.of(studentReport, otherReport));

        List<ReportResponse> responses = reportService.getAllReports(coordinator);

        assertEquals(2, responses.size());
        assertEquals("PENDING", responses.get(0).getStatus());
        assertEquals("CERTIFIED", responses.get(1).getStatus());
        assertEquals("CERTIFIED", responses.get(1).getCertificationStatus());
        assertTrue(responses.get(1).getStatusHistory().contains("Supervisor certification submitted"));

        verify(reportRepository).findAll();
        verify(reportRepository, never()).findAllByStudentId(any());
    }

    @Test
    void adminCanOpenAnyReportStatusDetails() {
        InternshipReport otherReport = report(
                2L,
                otherStudent.getId(),
                "ROKETSAN",
                ReportStatus.APPROVED,
                CertificationStatus.CERTIFIED,
                true,
                "2026-05-19T13:00:00 - Coordinator assessment completed with decision APPROVED"
        );

        otherReport.setCoordinatorFeedback("Approved after final review.");
        otherReport.setAssessedByEmail(admin.getEmail());
        otherReport.setAssessedAt(LocalDateTime.of(2026, 5, 19, 13, 0));

        when(reportRepository.findById(2L)).thenReturn(Optional.of(otherReport));

        ReportResponse response = reportService.getReportById(2L, admin);

        assertEquals(2L, response.getId());
        assertEquals(otherStudent.getId(), response.getStudentId());
        assertEquals("APPROVED", response.getStatus());
        assertEquals("CERTIFIED", response.getCertificationStatus());
        assertEquals("Approved after final review.", response.getCoordinatorFeedback());
        assertEquals(admin.getEmail(), response.getAssessedByEmail());
        assertNotNull(response.getAssessedAt());
        assertTrue(response.getStatusHistory().contains("Coordinator assessment completed with decision APPROVED"));

        verify(reportRepository).findById(2L);
        verify(reportRepository, never()).findByIdAndStudentId(any(), any());
    }

    private InternshipReport report(
            Long id,
            Long studentId,
            String companyName,
            ReportStatus status,
            CertificationStatus certificationStatus,
            boolean submitted,
            String statusHistory
    ) {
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
        report.setStatus(status);
        report.setCertificationStatus(certificationStatus);
        report.setSubmitted(submitted);
        report.setCreatedAt(LocalDateTime.of(2026, 5, 19, 10, 0));
        report.setStatusHistory(statusHistory);
        return report;
    }
}
