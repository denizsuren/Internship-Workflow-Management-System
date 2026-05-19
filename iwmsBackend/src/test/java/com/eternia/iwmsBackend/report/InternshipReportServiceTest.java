package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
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

    @BeforeEach
    void setUp() {
        reportRepository = mock(InternshipReportRepository.class);
        semesterRepository = mock(InternshipSemesterRepository.class);
        reportService = new InternshipReportService(reportRepository, semesterRepository);
        student = new User(10L, "Student User", "student@cs.hacettepe.edu.tr", "secret", Role.STUDENT, true);
    }

    @Test
    void createDraftStoresUploadedPdfData() {
        byte[] pdfBytes = "%PDF-1.4\nsample".getBytes();
        MockMultipartFile reportFile = new MockMultipartFile(
                "reportFile",
                "signed_report.pdf",
                "application/pdf",
                pdfBytes
        );
        ReportRequest request = validRequest();

        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> {
            InternshipReport report = invocation.getArgument(0);
            report.setId(1L);
            return report;
        });

        ReportResponse response = reportService.createDraft(request, reportFile, student);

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
    void createDraftRejectsNonPdfUpload() {
        MockMultipartFile textFile = new MockMultipartFile(
                "reportFile",
                "signed_report.pdf",
                "application/pdf",
                "not a pdf".getBytes()
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> reportService.createDraft(validRequest(), textFile, student)
        );

        assertEquals("Report file content is not a valid PDF", exception.getMessage());
        verifyNoInteractions(reportRepository);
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
    void submitReportWithStoredPdfMovesReportToPending() {
        InternshipReport report = validDraftReport();
        report.setReportFileData("%PDF-1.4\nsample".getBytes());
        report.setReportFileContentType("application/pdf");
        report.setReportFileSize((long) report.getReportFileData().length);

        when(reportRepository.findByIdAndStudentId(1L, student.getId())).thenReturn(Optional.of(report));
        when(semesterRepository.findAll()).thenReturn(List.of());
        when(reportRepository.findAllByStudentId(student.getId())).thenReturn(List.of());
        when(reportRepository.save(any(InternshipReport.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReportResponse response = reportService.submitReport(1L, student);

        assertTrue(response.getSubmitted());
        assertEquals("PENDING", response.getStatus());
        assertEquals("PENDING", response.getCertificationStatus());
        verify(reportRepository).save(report);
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
}
