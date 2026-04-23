package com.eternia.iwmsBackend.supervisor;

import java.time.LocalDateTime;

public class SupervisorAccessContextResponse {

    private Long requestId;
    private Long studentId;
    private Long reportId;
    private String companyName;
    private String supervisorEmail;
    private String reportStatus;
    private String certificationStatus;
    private LocalDateTime tokenExpiresAt;

    public SupervisorAccessContextResponse() {
    }

    public SupervisorAccessContextResponse(Long requestId, Long studentId, Long reportId,
                                           String companyName, String supervisorEmail,
                                           String reportStatus, String certificationStatus,
                                           LocalDateTime tokenExpiresAt) {
        this.requestId = requestId;
        this.studentId = studentId;
        this.reportId = reportId;
        this.companyName = companyName;
        this.supervisorEmail = supervisorEmail;
        this.reportStatus = reportStatus;
        this.certificationStatus = certificationStatus;
        this.tokenExpiresAt = tokenExpiresAt;
    }

    public Long getRequestId() {
        return requestId;
    }

    public Long getStudentId() {
        return studentId;
    }

    public Long getReportId() {
        return reportId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getSupervisorEmail() {
        return supervisorEmail;
    }

    public String getReportStatus() {
        return reportStatus;
    }

    public String getCertificationStatus() {
        return certificationStatus;
    }

    public LocalDateTime getTokenExpiresAt() {
        return tokenExpiresAt;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public void setReportId(Long reportId) {
        this.reportId = reportId;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public void setSupervisorEmail(String supervisorEmail) {
        this.supervisorEmail = supervisorEmail;
    }

    public void setReportStatus(String reportStatus) {
        this.reportStatus = reportStatus;
    }

    public void setCertificationStatus(String certificationStatus) {
        this.certificationStatus = certificationStatus;
    }

    public void setTokenExpiresAt(LocalDateTime tokenExpiresAt) {
        this.tokenExpiresAt = tokenExpiresAt;
    }
}
