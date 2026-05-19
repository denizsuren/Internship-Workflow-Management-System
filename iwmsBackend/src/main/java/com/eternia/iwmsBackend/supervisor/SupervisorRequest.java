package com.eternia.iwmsBackend.supervisor;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "supervisor_requests")
public class SupervisorRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;

    private Long reportId;

    private String companyName;

    @Column(nullable = false)
    private String supervisorEmail;

    @Enumerated(EnumType.STRING)
    private SupervisorRequestStatus status;

    @Column(unique = true)
    @JsonIgnore
    private String accessToken;

    @JsonIgnore
    private String otpCode;

    private Boolean verified;

    private Boolean accessUsed;

    private LocalDateTime createdAt;

    private LocalDateTime verifiedAt;

    private LocalDateTime tokenExpiresAt;

    private LocalDateTime accessUsedAt;

    private Integer failedOtpAttempts;

    private LocalDateTime otpLockedUntil;

    @Column(length = 4000)
    private String statusHistory;

    public SupervisorRequest() {
    }

    public SupervisorRequest(Long id, Long studentId, Long reportId, String supervisorEmail,
                             SupervisorRequestStatus status, String accessToken,
                             String otpCode, Boolean verified,
                             LocalDateTime createdAt, LocalDateTime verifiedAt) {
        this.id = id;
        this.studentId = studentId;
        this.reportId = reportId;
        this.supervisorEmail = supervisorEmail;
        this.status = status;
        this.accessToken = accessToken;
        this.otpCode = otpCode;
        this.verified = verified;
        this.createdAt = createdAt;
        this.verifiedAt = verifiedAt;
    }

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();

        if (this.status == null) {
            this.status = SupervisorRequestStatus.PENDING;
        }

        if (this.verified == null) {
            this.verified = false;
        }

        if (this.accessUsed == null) {
            this.accessUsed = false;
        }

        if (this.failedOtpAttempts == null) {
            this.failedOtpAttempts = 0;
        }
    }

    public Long getId() {
        return id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public String getSupervisorEmail() {
        return supervisorEmail;
    }

    public Long getReportId() {
        return reportId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public SupervisorRequestStatus getStatus() {
        return status;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public Boolean getVerified() {
        return verified;
    }

    public Boolean getAccessUsed() {
        return accessUsed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getVerifiedAt() {
        return verifiedAt;
    }

    public LocalDateTime getTokenExpiresAt() {
        return tokenExpiresAt;
    }

    public LocalDateTime getAccessUsedAt() {
        return accessUsedAt;
    }

    public Integer getFailedOtpAttempts() {
        return failedOtpAttempts;
    }

    public LocalDateTime getOtpLockedUntil() {
        return otpLockedUntil;
    }

    public String getStatusHistory() {
        return statusHistory;
    }

    public void setId(Long id) {
        this.id = id;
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

    public void setStatus(SupervisorRequestStatus status) {
        this.status = status;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }

    public void setVerified(Boolean verified) {
        this.verified = verified;
    }

    public void setAccessUsed(Boolean accessUsed) {
        this.accessUsed = accessUsed;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setVerifiedAt(LocalDateTime verifiedAt) {
        this.verifiedAt = verifiedAt;
    }

    public void setTokenExpiresAt(LocalDateTime tokenExpiresAt) {
        this.tokenExpiresAt = tokenExpiresAt;
    }

    public void setAccessUsedAt(LocalDateTime accessUsedAt) {
        this.accessUsedAt = accessUsedAt;
    }

    public void setFailedOtpAttempts(Integer failedOtpAttempts) {
        this.failedOtpAttempts = failedOtpAttempts;
    }

    public void setOtpLockedUntil(LocalDateTime otpLockedUntil) {
        this.otpLockedUntil = otpLockedUntil;
    }

    public void setStatusHistory(String statusHistory) {
        this.statusHistory = statusHistory;
    }
}
