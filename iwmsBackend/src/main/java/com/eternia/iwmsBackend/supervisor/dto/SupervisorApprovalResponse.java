package com.eternia.iwmsBackend.supervisor.dto;

import com.eternia.iwmsBackend.supervisor.SupervisorRequestStatus;

import java.time.LocalDateTime;

public class SupervisorApprovalResponse {

    private Long id;
    private Long studentId;
    private Long reportId;
    private String supervisorEmail;
    private SupervisorRequestStatus status;
    private Boolean verified;
    private LocalDateTime createdAt;
    private LocalDateTime verifiedAt;
    private String accessToken;
    private String otpCode;

    public SupervisorApprovalResponse() {
    }

    public SupervisorApprovalResponse(Long id,
                                      Long studentId,
                                      Long reportId,
                                      String supervisorEmail,
                                      SupervisorRequestStatus status,
                                      Boolean verified,
                                      LocalDateTime createdAt,
                                      LocalDateTime verifiedAt,
                                      String accessToken,
                                      String otpCode) {
        this.id = id;
        this.studentId = studentId;
        this.reportId = reportId;
        this.supervisorEmail = supervisorEmail;
        this.status = status;
        this.verified = verified;
        this.createdAt = createdAt;
        this.verifiedAt = verifiedAt;
        this.accessToken = accessToken;
        this.otpCode = otpCode;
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

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }
}
