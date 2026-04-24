package com.eternia.iwmsBackend.supervisor.dto;

import com.eternia.iwmsBackend.supervisor.SupervisorRequestStatus;

import java.time.LocalDateTime;

public class SupervisorRequestResponse {

    private Long id;
    private Long studentId;
    private Long reportId;
    private String companyName;
    private String supervisorEmail;
    private SupervisorRequestStatus status;
    private Boolean verified;
    private LocalDateTime createdAt;
    private LocalDateTime verifiedAt;
    private LocalDateTime tokenExpiresAt;
    private LocalDateTime accessUsedAt;
    private String statusHistory;

    public SupervisorRequestResponse() {
    }

    public SupervisorRequestResponse(Long id,
                                     Long studentId,
                                     Long reportId,
                                     String companyName,
                                     String supervisorEmail,
                                     SupervisorRequestStatus status,
                                     Boolean verified,
                                     LocalDateTime createdAt,
                                     LocalDateTime verifiedAt,
                                     LocalDateTime tokenExpiresAt,
                                     LocalDateTime accessUsedAt,
                                     String statusHistory) {
        this.id = id;
        this.studentId = studentId;
        this.reportId = reportId;
        this.companyName = companyName;
        this.supervisorEmail = supervisorEmail;
        this.status = status;
        this.verified = verified;
        this.createdAt = createdAt;
        this.verifiedAt = verifiedAt;
        this.tokenExpiresAt = tokenExpiresAt;
        this.accessUsedAt = accessUsedAt;
        this.statusHistory = statusHistory;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public Long getReportId() {
        return reportId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public void setReportId(Long reportId) {
        this.reportId = reportId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getSupervisorEmail() {
        return supervisorEmail;
    }

    public void setSupervisorEmail(String supervisorEmail) {
        this.supervisorEmail = supervisorEmail;
    }

    public SupervisorRequestStatus getStatus() {
        return status;
    }

    public void setStatus(SupervisorRequestStatus status) {
        this.status = status;
    }

    public Boolean getVerified() {
        return verified;
    }

    public void setVerified(Boolean verified) {
        this.verified = verified;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getVerifiedAt() {
        return verifiedAt;
    }

    public void setVerifiedAt(LocalDateTime verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public LocalDateTime getTokenExpiresAt() {
        return tokenExpiresAt;
    }

    public void setTokenExpiresAt(LocalDateTime tokenExpiresAt) {
        this.tokenExpiresAt = tokenExpiresAt;
    }

    public LocalDateTime getAccessUsedAt() {
        return accessUsedAt;
    }

    public void setAccessUsedAt(LocalDateTime accessUsedAt) {
        this.accessUsedAt = accessUsedAt;
    }

    public String getStatusHistory() {
        return statusHistory;
    }

    public void setStatusHistory(String statusHistory) {
        this.statusHistory = statusHistory;
    }
}
