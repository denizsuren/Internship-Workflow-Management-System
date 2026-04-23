package com.eternia.iwmsBackend.report.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class SupervisorCertificationContextResponse {

    private Long reportId;
    private Long requestId;
    private String studentName;
    private String supervisorEmail;
    private String companyName;
    private LocalDate startDate;
    private LocalDate endDate;
    private String reportStatus;
    private String certificationMethod;
    private String signedDocumentName;
    private LocalDateTime certifiedAt;

    public SupervisorCertificationContextResponse() {
    }

    public SupervisorCertificationContextResponse(Long reportId,
                                                  Long requestId,
                                                  String studentName,
                                                  String supervisorEmail,
                                                  String companyName,
                                                  LocalDate startDate,
                                                  LocalDate endDate,
                                                  String reportStatus,
                                                  String certificationMethod,
                                                  String signedDocumentName,
                                                  LocalDateTime certifiedAt) {
        this.reportId = reportId;
        this.requestId = requestId;
        this.studentName = studentName;
        this.supervisorEmail = supervisorEmail;
        this.companyName = companyName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.reportStatus = reportStatus;
        this.certificationMethod = certificationMethod;
        this.signedDocumentName = signedDocumentName;
        this.certifiedAt = certifiedAt;
    }

    public Long getReportId() {
        return reportId;
    }

    public void setReportId(Long reportId) {
        this.reportId = reportId;
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getSupervisorEmail() {
        return supervisorEmail;
    }

    public void setSupervisorEmail(String supervisorEmail) {
        this.supervisorEmail = supervisorEmail;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public String getReportStatus() {
        return reportStatus;
    }

    public void setReportStatus(String reportStatus) {
        this.reportStatus = reportStatus;
    }

    public String getCertificationMethod() {
        return certificationMethod;
    }

    public void setCertificationMethod(String certificationMethod) {
        this.certificationMethod = certificationMethod;
    }

    public String getSignedDocumentName() {
        return signedDocumentName;
    }

    public void setSignedDocumentName(String signedDocumentName) {
        this.signedDocumentName = signedDocumentName;
    }

    public LocalDateTime getCertifiedAt() {
        return certifiedAt;
    }

    public void setCertifiedAt(LocalDateTime certifiedAt) {
        this.certifiedAt = certifiedAt;
    }
}
