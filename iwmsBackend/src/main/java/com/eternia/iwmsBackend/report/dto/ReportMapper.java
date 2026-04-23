package com.eternia.iwmsBackend.report.dto;

import com.eternia.iwmsBackend.report.InternshipReport;

public class ReportMapper {

    private ReportMapper() {
    }

    public static InternshipReport toEntity(ReportRequest request) {
        InternshipReport report = new InternshipReport();
        report.setStudentId(request.getStudentId());
        report.setCompanyName(request.getCompanyName());
        report.setStartDate(request.getStartDate());
        report.setEndDate(request.getEndDate());
        report.setAttendanceRate(request.getAttendanceRate());
        report.setReportFileName(request.getReportFileName());
        return report;
    }

    public static ReportResponse toResponse(InternshipReport report) {
        return new ReportResponse(
                report.getId(),
                report.getStudentId(),
                report.getCompanyName(),
                report.getStartDate(),
                report.getEndDate(),
                report.getAttendanceRate(),
                report.getReportFileName(),
                report.getInternshipResultSummary(),
                report.getReportEvaluationSummary(),
                report.getSupervisorComments(),
                report.getCertificationMethod(),
                report.getSignedDocumentName(),
                report.getCertifiedByEmail(),
                report.getCertifiedAt(),
                report.getAssessmentFeedback(),
                report.getAssessedByEmail(),
                report.getAssessedAt(),
                report.getStatus() != null ? report.getStatus().name() : null,
                report.getCertificationStatus() != null ? report.getCertificationStatus().name() : null,
                report.getSupervisorEvaluation(),
                report.getSupervisorComment(),
                report.getSupervisorSignature(),
                report.getCoordinatorFeedback(),
                report.getStatusHistory(),
                report.isSubmitted(),
                report.getCreatedAt(),
                report.getCertificationSubmittedAt(),
                report.getAssessedAt()
        );
    }
}
