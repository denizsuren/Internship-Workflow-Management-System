package com.eternia.iwmsBackend.report;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "internship_reports")
public class InternshipReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;

    private String companyName;

    private LocalDate startDate;

    private LocalDate endDate;

    private Integer attendanceRate;

    private String reportFileName;

    @Basic(fetch = FetchType.LAZY)
    @Column(columnDefinition = "bytea")
    private byte[] reportFileData;

    private String reportFileContentType;

    private Long reportFileSize;

    @Column(length = 4000)
    private String internshipResultSummary;

    @Column(length = 4000)
    private String reportEvaluationSummary;

    @Column(length = 4000)
    private String supervisorComments;

    private String certificationMethod;

    private String signedDocumentName;

    private String certifiedByEmail;

    private LocalDateTime certifiedAt;

    @Column(length = 4000)
    private String assessmentFeedback;

    private String assessedByEmail;

    private LocalDateTime assessedAt;

    @Enumerated(EnumType.STRING)
    private ReportStatus status;

    @Enumerated(EnumType.STRING)
    private CertificationStatus certificationStatus;

    @Column(length = 1000)
    private String supervisorEvaluation;

    @Column(length = 2000)
    private String supervisorComment;

    private String supervisorSignature;

    private LocalDateTime certificationSubmittedAt;

    @Column(length = 2000)
    private String coordinatorFeedback;

    @Column(length = 4000)
    private String statusHistory;

    private Boolean submitted;
    private LocalDateTime createdAt;

    public InternshipReport() {
    }

    public InternshipReport(Long id, Long studentId, String companyName, LocalDate startDate, LocalDate endDate,
            Integer attendanceRate, String reportFileName, ReportStatus status,
            Boolean submitted, LocalDateTime createdAt) {
        this.id = id;
        this.studentId = studentId;
        this.companyName = companyName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.attendanceRate = attendanceRate;
        this.reportFileName = reportFileName;
        this.internshipResultSummary = null;
        this.reportEvaluationSummary = null;
        this.supervisorComments = null;
        this.certificationMethod = null;
        this.signedDocumentName = null;
        this.certifiedByEmail = null;
        this.certifiedAt = null;
        this.assessmentFeedback = null;
        this.assessedByEmail = null;
        this.assessedAt = null;
        this.status = status;
        this.submitted = submitted;
        this.createdAt = createdAt;
    }

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();

        if (this.submitted == null) {
            this.submitted = false;
        }

        if (this.status == null) {
            this.status = ReportStatus.DRAFT;
        }

        if (this.certificationStatus == null) {
            this.certificationStatus = CertificationStatus.NOT_REQUESTED;
        }
    }

    public Long getId() {
        return id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public Integer getAttendanceRate() {
        return attendanceRate;
    }

    public String getReportFileName() {
        return reportFileName;
    }

    public byte[] getReportFileData() {
        return reportFileData;
    }

    public String getReportFileContentType() {
        return reportFileContentType;
    }

    public Long getReportFileSize() {
        return reportFileSize;
    }

    public String getInternshipResultSummary() {
        return internshipResultSummary;
    }

    public String getReportEvaluationSummary() {
        return reportEvaluationSummary;
    }

    public String getSupervisorComments() {
        return supervisorComments;
    }

    public String getCertificationMethod() {
        return certificationMethod;
    }

    public String getSignedDocumentName() {
        return signedDocumentName;
    }

    public String getCertifiedByEmail() {
        return certifiedByEmail;
    }

    public LocalDateTime getCertifiedAt() {
        return certifiedAt;
    }

    public String getAssessmentFeedback() {
        return assessmentFeedback;
    }

    public String getAssessedByEmail() {
        return assessedByEmail;
    }



    public ReportStatus getStatus() {
        return status;
    }

    public CertificationStatus getCertificationStatus() {
        return certificationStatus;
    }

    public String getSupervisorEvaluation() {
        return supervisorEvaluation;
    }

    public String getSupervisorComment() {
        return supervisorComment;
    }

    public String getSupervisorSignature() {
        return supervisorSignature;
    }

    public LocalDateTime getCertificationSubmittedAt() {
        return certificationSubmittedAt;
    }

    public String getCoordinatorFeedback() {
        return coordinatorFeedback;
    }

    public String getStatusHistory() {
        return statusHistory;
    }

    public LocalDateTime getAssessedAt() {
        return assessedAt;
    }

    public Boolean isSubmitted() {
        return submitted;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public void setAttendanceRate(Integer attendanceRate) {
        this.attendanceRate = attendanceRate;
    }

    public void setReportFileName(String reportFileName) {
        this.reportFileName = reportFileName;
    }

    public void setReportFileData(byte[] reportFileData) {
        this.reportFileData = reportFileData;
    }

    public void setReportFileContentType(String reportFileContentType) {
        this.reportFileContentType = reportFileContentType;
    }

    public void setReportFileSize(Long reportFileSize) {
        this.reportFileSize = reportFileSize;
    }

    public void setInternshipResultSummary(String internshipResultSummary) {
        this.internshipResultSummary = internshipResultSummary;
    }

    public void setReportEvaluationSummary(String reportEvaluationSummary) {
        this.reportEvaluationSummary = reportEvaluationSummary;
    }

    public void setSupervisorComments(String supervisorComments) {
        this.supervisorComments = supervisorComments;
    }

    public void setCertificationMethod(String certificationMethod) {
        this.certificationMethod = certificationMethod;
    }

    public void setSignedDocumentName(String signedDocumentName) {
        this.signedDocumentName = signedDocumentName;
    }

    public void setCertifiedByEmail(String certifiedByEmail) {
        this.certifiedByEmail = certifiedByEmail;
    }

    public void setCertifiedAt(LocalDateTime certifiedAt) {
        this.certifiedAt = certifiedAt;
    }

    public void setAssessmentFeedback(String assessmentFeedback) {
        this.assessmentFeedback = assessmentFeedback;
    }

    public void setAssessedByEmail(String assessedByEmail) {
        this.assessedByEmail = assessedByEmail;
    }

    public void setAssessedAt(LocalDateTime assessedAt) {
        this.assessedAt = assessedAt;
    }

    public void setStatus(ReportStatus status) {
        this.status = status;
    }

    public void setCertificationStatus(CertificationStatus certificationStatus) {
        this.certificationStatus = certificationStatus;
    }

    public void setSupervisorEvaluation(String supervisorEvaluation) {
        this.supervisorEvaluation = supervisorEvaluation;
    }

    public void setSupervisorComment(String supervisorComment) {
        this.supervisorComment = supervisorComment;
    }

    public void setSupervisorSignature(String supervisorSignature) {
        this.supervisorSignature = supervisorSignature;
    }

    public void setCertificationSubmittedAt(LocalDateTime certificationSubmittedAt) {
        this.certificationSubmittedAt = certificationSubmittedAt;
    }

    public void setCoordinatorFeedback(String coordinatorFeedback) {
        this.coordinatorFeedback = coordinatorFeedback;
    }

    public void setStatusHistory(String statusHistory) {
        this.statusHistory = statusHistory;
    }

    public void setSubmitted(Boolean submitted) {
        this.submitted = submitted;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
