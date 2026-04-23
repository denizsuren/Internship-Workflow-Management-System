package com.eternia.iwmsBackend.report.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ReportResponse {

    private Long id;
    private Long studentId;
    private String companyName;
    private LocalDate startDate;
    private LocalDate endDate;
    private Integer attendanceRate;
    private String reportFileName;
    private String status;
    private String certificationStatus;
    private String supervisorEvaluation;
    private String supervisorComment;
    private String supervisorSignature;
    private String coordinatorFeedback;
    private String statusHistory;
    private Boolean submitted;
    private LocalDateTime createdAt;
    private LocalDateTime certificationSubmittedAt;
    private LocalDateTime assessedAt;

    public ReportResponse() {
    }

    public ReportResponse(Long id, Long studentId, String companyName, LocalDate startDate,
                          LocalDate endDate, Integer attendanceRate, String reportFileName,
                          String status, String certificationStatus, String supervisorEvaluation,
                          String supervisorComment, String supervisorSignature,
                          String coordinatorFeedback, String statusHistory, Boolean submitted,
                          LocalDateTime createdAt, LocalDateTime certificationSubmittedAt,
                          LocalDateTime assessedAt) {
        this.id = id;
        this.studentId = studentId;
        this.companyName = companyName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.attendanceRate = attendanceRate;
        this.reportFileName = reportFileName;
        this.status = status;
        this.certificationStatus = certificationStatus;
        this.supervisorEvaluation = supervisorEvaluation;
        this.supervisorComment = supervisorComment;
        this.supervisorSignature = supervisorSignature;
        this.coordinatorFeedback = coordinatorFeedback;
        this.statusHistory = statusHistory;
        this.submitted = submitted;
        this.createdAt = createdAt;
        this.certificationSubmittedAt = certificationSubmittedAt;
        this.assessedAt = assessedAt;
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

    public String getStatus() {
        return status;
    }

    public String getCertificationStatus() {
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

    public String getCoordinatorFeedback() {
        return coordinatorFeedback;
    }

    public String getStatusHistory() {
        return statusHistory;
    }

    public Boolean getSubmitted() {
        return submitted;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getCertificationSubmittedAt() {
        return certificationSubmittedAt;
    }

    public LocalDateTime getAssessedAt() {
        return assessedAt;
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

    public void setStatus(String status) {
        this.status = status;
    }

    public void setCertificationStatus(String certificationStatus) {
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

    public void setCertificationSubmittedAt(LocalDateTime certificationSubmittedAt) {
        this.certificationSubmittedAt = certificationSubmittedAt;
    }

    public void setAssessedAt(LocalDateTime assessedAt) {
        this.assessedAt = assessedAt;
    }
}
