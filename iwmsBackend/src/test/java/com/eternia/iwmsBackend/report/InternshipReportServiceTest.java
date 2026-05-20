package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.report.dto.ReportRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import com.eternia.iwmsBackend.semester.InternshipSemesterRepository;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InternshipReportServiceTest {

    private InternshipReportRepository reportRepository;
    private InternshipSemesterRepository semesterRepository;
    private InternshipReportService reportService;

    private User student;
    private User anotherStudent;
    private User admin;
    private User coordinator;

    @BeforeEach
    void setUp() {
        reportRepository = mock(InternshipReportRepository.class);
        semesterRepository = mock(InternshipSemesterRepository.class);
        reportService = new InternshipReportService(reportRepository, semesterRepository);

        student = new User(10L, "Student User", "student@cs.hacettepe.edu.tr", "secret", Role.STUDENT, true);
        anotherStudent = new User(20L, "Other Student", "other@cs.hacettepe.edu.tr", "secret", Role.STUDENT, true);
        admin = new User(1L, "Admin User", "admin@iwms.local", "secret", Role.ADMIN, true);
        coordinator = new User(2L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);
    }

    @Test
    void createDraftCreatesDraftForCurrentStudentAndIgnoresRequestStudentId() {
        ReportRequest request = new ReportRequest(
                999L,
                "ASELSAN",
                LocalDate.of(2025, 7, 1),
                LocalDate.of(2025, 7, 30),
                100,
                "signed_report.pdf"
        );

        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> {
            InternshipReport report = invocation.getArgument(0);
            report.setId(1L);
            return report;
        });

        ReportResponse response = reportService.createDraft(request, student);

        assertEquals(1L, response.getId());
        assertEquals(student.getId(), response.getStudentId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals("DRAFT", response.getStatus());
        assertEquals("NOT_REQUESTED", response.getCertificationStatus());
        assertFalse(response.getSubmitted());
        assertNotNull(response.getStatusHistory());
        assertTrue(response.getStatusHistory().contains("Report draft created"));

        ArgumentCaptor<InternshipReport> reportCaptor = ArgumentCaptor.forClass(InternshipReport.class);
        verify(reportRepository).save(reportCaptor.capture());

        InternshipReport saved = reportCaptor.getValue();
        assertEquals(student.getId(), saved.getStudentId());
        assertEquals(ReportStatus.DRAFT, saved.getStatus());
        assertEquals(CertificationStatus.NOT_REQUESTED, saved.getCertificationStatus());
        assertFalse(saved.isSubmitted());
    }

    @Test
    void createDraftStoresUploadedPdfData() {
        byte[] pdfBytes = pdfBytes();
        MockMultipartFile reportFile = validPdfFile("signed_report.pdf", pdfBytes);

        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> {
            InternshipReport report = invocation.getArgument(0);
            report.setId(1L);
            return report;
        });

        ReportResponse response = reportService.createDraft(validRequest(), reportFile, student);

        ArgumentCaptor<InternshipReport> reportCaptor = ArgumentCaptor.forClass(InternshipReport.class);
        verify(reportRepository).save(reportCaptor.capture());

        InternshipReport savedReport = reportCaptor.getValue();

        assertEquals("signed_report.pdf", response.getReportFileName());
        assertEquals("signed_report.pdf", savedReport.getReportFileName());
        assertEquals("application/pdf", savedReport.getReportFileContentType());
        assertEquals(pdfBytes.length, savedReport.getReportFileSize());
        assertArrayEquals(pdfBytes, savedReport.getReportFileData());
    }

    @Test
    void createDraftRejectsEmptyPdfUpload() {
        MockMultipartFile emptyFile = new MockMultipartFile(
                "reportFile",
                "signed_report.pdf",
                "application/pdf",
                new byte[0]
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.createDraft(validRequest(), emptyFile, student)
        );

        assertEquals("Signed PDF report upload cannot be empty", exception.getMessage());
        verifyNoInteractions(reportRepository);
    }

    @Test
    void createDraftRejectsPdfUploadLargerThanTenMb() {
        byte[] largePdf = new byte[(10 * 1024 * 1024) + 1];
        byte[] signature = "%PDF-".getBytes();
        System.arraycopy(signature, 0, largePdf, 0, signature.length);

        MockMultipartFile largeFile = new MockMultipartFile(
                "reportFile",
                "large_report.pdf",
                "application/pdf",
                largePdf
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.createDraft(validRequest(), largeFile, student)
        );

        assertEquals("Report PDF must not exceed 10 MB", exception.getMessage());
        verifyNoInteractions(reportRepository);
    }

    @Test
    void createDraftRejectsUploadWithoutPdfExtension() {
        MockMultipartFile textFile = new MockMultipartFile(
                "reportFile",
                "signed_report.txt",
                "text/plain",
                pdfBytes()
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.createDraft(validRequest(), textFile, student)
        );

        assertEquals("Report file must have a .pdf extension", exception.getMessage());
        verifyNoInteractions(reportRepository);
    }

    @Test
    void createDraftRejectsInvalidPdfContentEvenWhenExtensionIsPdf() {
        MockMultipartFile invalidPdf = new MockMultipartFile(
                "reportFile",
                "signed_report.pdf",
                "application/pdf",
                "not a pdf".getBytes()
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.createDraft(validRequest(), invalidPdf, student)
        );

        assertEquals("Report file content is not a valid PDF", exception.getMessage());
        verifyNoInteractions(reportRepository);
    }

    @Test
    void getAllReportsReturnsOnlyCurrentStudentReportsForStudentRole() {
        InternshipReport report = validDraftReport();
        when(reportRepository.findAllByStudentId(student.getId())).thenReturn(List.of(report));

        List<ReportResponse> responses = reportService.getAllReports(student);

        assertEquals(1, responses.size());
        assertEquals(student.getId(), responses.get(0).getStudentId());

        verify(reportRepository).findAllByStudentId(student.getId());
        verify(reportRepository, never()).findAll();
    }

    @Test
    void getAllReportsReturnsAllReportsForAdminAndCoordinator() {
        InternshipReport first = validDraftReport();
        InternshipReport second = validDraftReport();
        second.setId(2L);
        second.setStudentId(anotherStudent.getId());

        when(reportRepository.findAll()).thenReturn(List.of(first, second));

        List<ReportResponse> adminResponses = reportService.getAllReports(admin);
        List<ReportResponse> coordinatorResponses = reportService.getAllReports(coordinator);

        assertEquals(2, adminResponses.size());
        assertEquals(2, coordinatorResponses.size());

        verify(reportRepository, times(2)).findAll();
        verify(reportRepository, never()).findAllByStudentId(any());
    }

    @Test
    void getReportByIdUsesStudentScopedLookupForStudentRole() {
        InternshipReport report = validDraftReport();
        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));

        ReportResponse response = reportService.getReportById(1L, student);

        assertEquals(1L, response.getId());
        assertEquals(student.getId(), response.getStudentId());

        verify(reportRepository).findByIdAndStudentId(1L, student.getId());
        verify(reportRepository, never()).findById(1L);
    }

    @Test
    void getReportByIdUsesGlobalLookupForAdmin() {
        InternshipReport report = validDraftReport();
        when(reportRepository.findById(1L)).thenReturn(Optional.of(report));

        ReportResponse response = reportService.getReportById(1L, admin);

        assertEquals(1L, response.getId());

        verify(reportRepository).findById(1L);
        verify(reportRepository, never()).findByIdAndStudentId(any(), any());
    }

    @Test
    void studentCannotAccessAnotherStudentsReport() {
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
    void updateDraftUpdatesEditableDraftAndStoresNewPdfUpload() {
        InternshipReport draft = validDraftReport();
        MockMultipartFile newPdf = validPdfFile("updated_report.pdf", pdfBytes());

        ReportRequest updateRequest = new ReportRequest(
                student.getId(),
                "HAVELSAN",
                LocalDate.of(2025, 8, 1),
                LocalDate.of(2025, 8, 31),
                95,
                "old_name.pdf"
        );

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(draft));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReportResponse response = reportService.updateDraft(1L, updateRequest, newPdf, student);

        assertEquals("HAVELSAN", response.getCompanyName());
        assertEquals(LocalDate.of(2025, 8, 1), response.getStartDate());
        assertEquals(LocalDate.of(2025, 8, 31), response.getEndDate());
        assertEquals(95, response.getAttendanceRate());
        assertEquals("updated_report.pdf", response.getReportFileName());

        assertEquals("updated_report.pdf", draft.getReportFileName());
        assertArrayEquals(pdfBytes(), draft.getReportFileData());
        assertEquals("application/pdf", draft.getReportFileContentType());

        verify(reportRepository).save(draft);
    }

    @Test
    void updateDraftRejectsSubmittedReport() {
        InternshipReport submitted = validSubmittedReport();

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(submitted));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.updateDraft(1L, validRequest(), student)
        );

        assertEquals("Submitted reports cannot be edited", exception.getMessage());

        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void deleteReportDeletesEditableDraft() {
        InternshipReport draft = validDraftReport();
        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(draft));

        reportService.deleteReport(1L, student);

        verify(reportRepository).delete(draft);
    }

    @Test
    void deleteReportRejectsSubmittedReport() {
        InternshipReport submitted = validSubmittedReport();

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(submitted));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.deleteReport(1L, student)
        );

        assertEquals("Submitted reports cannot be deleted", exception.getMessage());

        verify(reportRepository, never()).delete(any(InternshipReport.class));
    }

    @Test
    void submitReportWithStoredPdfMovesReportToPendingAndAddsHistory() {
        InternshipReport report = validDraftReportWithPdf();

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());
        when(reportRepository.findAllByStudentId(student.getId())).thenReturn(List.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReportResponse response = reportService.submitReport(1L, student);

        assertTrue(response.getSubmitted());
        assertEquals("PENDING", response.getStatus());
        assertEquals("PENDING", response.getCertificationStatus());
        assertNotNull(response.getStatusHistory());
        assertTrue(response.getStatusHistory().contains("Report submitted and waiting for supervisor certification"));

        assertTrue(report.isSubmitted());
        assertEquals(ReportStatus.PENDING, report.getStatus());
        assertEquals(CertificationStatus.PENDING, report.getCertificationStatus());

        verify(reportRepository).save(report);
    }

    @Test
    void submitReportRequiresStoredPdfUpload() {
        InternshipReport report = validDraftReport();

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Signed PDF report upload is required", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsMissingCompanyName() {
        InternshipReport report = validDraftReportWithPdf();
        report.setCompanyName(" ");

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Company name is required", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsMissingDates() {
        InternshipReport report = validDraftReportWithPdf();
        report.setStartDate(null);

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Start date and end date are required", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsEndDateBeforeStartDate() {
        InternshipReport report = validDraftReportWithPdf();
        report.setStartDate(LocalDate.of(2025, 7, 30));
        report.setEndDate(LocalDate.of(2025, 7, 1));

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("End date cannot be before start date", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportAcceptsExactlyTwentyWorkingDays() {
        InternshipReport report = validDraftReportWithPdf();
        report.setStartDate(LocalDate.of(2026, 7, 1));
        report.setEndDate(LocalDate.of(2026, 7, 28));

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());
        when(reportRepository.findAllByStudentId(student.getId())).thenReturn(List.of(report));
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReportResponse response = reportService.submitReport(1L, student);

        assertTrue(response.getSubmitted());
        assertEquals("PENDING", response.getStatus());

        verify(reportRepository).save(report);
    }

    @Test
    void submitReportRejectsDurationBelowTwentyWorkingDays() {
        InternshipReport report = validDraftReportWithPdf();
        report.setStartDate(LocalDate.of(2025, 7, 1));
        report.setEndDate(LocalDate.of(2025, 7, 10));

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Internship duration must be at least 20 working days", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportDoesNotCountWeekendDaysTowardMinimumDuration() {
        InternshipReport report = validDraftReportWithPdf();
        report.setStartDate(LocalDate.of(2026, 7, 1));
        report.setEndDate(LocalDate.of(2026, 7, 20));

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Internship duration must be at least 20 working days", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsMissingAttendanceRate() {
        InternshipReport report = validDraftReportWithPdf();
        report.setAttendanceRate(null);

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Attendance rate is required", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsAttendanceRateBelowZero() {
        InternshipReport report = validDraftReportWithPdf();
        report.setAttendanceRate(-1);

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Attendance rate must be between 0 and 100", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsAttendanceRateAboveHundred() {
        InternshipReport report = validDraftReportWithPdf();
        report.setAttendanceRate(101);

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Attendance rate must be between 0 and 100", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsAttendanceRateBelowEighty() {
        InternshipReport report = validDraftReportWithPdf();
        report.setAttendanceRate(79);

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Attendance rate must be at least 80%", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsStoredFileWithoutPdfExtension() {
        InternshipReport report = validDraftReportWithPdf();
        report.setReportFileName("signed_report.txt");

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Report file must have a .pdf extension", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsStoredFileWithInvalidPdfContent() {
        InternshipReport report = validDraftReportWithPdf();
        report.setReportFileData("not a pdf".getBytes());

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("Report file content is not a valid PDF", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    @Test
    void submitReportRejectsDuplicateOrganizationForSameStudent() {
        InternshipReport currentReport = validDraftReportWithPdf();

        InternshipReport alreadySubmittedReport = validSubmittedReport();
        alreadySubmittedReport.setId(77L);
        alreadySubmittedReport.setCompanyName("  aselsan  ");

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(currentReport));
        when(semesterRepository.findAll()).thenReturn(List.of());
        when(reportRepository.findAllByStudentId(student.getId()))
                .thenReturn(List.of(currentReport, alreadySubmittedReport));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.submitReport(1L, student)
        );

        assertEquals("You cannot submit two internships for the same organization", exception.getMessage());
        verify(reportRepository, never()).save(any(InternshipReport.class));
    }

    private ReportRequest validRequest() {
        return new ReportRequest(
                student.getId(),
                "ASELSAN",
                LocalDate.of(2025, 7, 1),
                LocalDate.of(2025, 7, 30),
                100,
                "signed_report.pdf"
        );
    }

    private InternshipReport validDraftReport() {
        InternshipReport report = new InternshipReport();
        report.setId(1L);
        report.setStudentId(student.getId());
        report.setCompanyName("ASELSAN");
        report.setStartDate(LocalDate.of(2025, 7, 1));
        report.setEndDate(LocalDate.of(2025, 7, 30));
        report.setAttendanceRate(100);
        report.setReportFileName("signed_report.pdf");
        report.setSubmitted(false);
        report.setStatus(ReportStatus.DRAFT);
        report.setCertificationStatus(CertificationStatus.NOT_REQUESTED);
        return report;
    }

    private InternshipReport validDraftReportWithPdf() {
        InternshipReport report = validDraftReport();
        report.setReportFileData(pdfBytes());
        report.setReportFileContentType("application/pdf");
        report.setReportFileSize((long) pdfBytes().length);
        return report;
    }

    private InternshipReport validSubmittedReport() {
        InternshipReport report = validDraftReportWithPdf();
        report.setSubmitted(true);
        report.setStatus(ReportStatus.PENDING);
        report.setCertificationStatus(CertificationStatus.PENDING);
        return report;
    }

    private MockMultipartFile validPdfFile(String filename, byte[] content) {
        return new MockMultipartFile(
                "reportFile",
                filename,
                "application/pdf",
                content
        );
    }

    private byte[] pdfBytes() {
        return "%PDF-1.4\nsample".getBytes();
    }
}
