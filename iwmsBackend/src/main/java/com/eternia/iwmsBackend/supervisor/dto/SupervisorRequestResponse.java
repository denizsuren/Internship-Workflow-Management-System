package com.eternia.iwmsBackend.supervisor.dto;

import com.eternia.iwmsBackend.supervisor.SupervisorRequestStatus;

import java.time.LocalDateTime;

public class SupervisorRequestResponse {

    private Long id;
    private Long studentId;
    private Long reportId;
    private String supervisorEmail;
    private SupervisorRequestStatus status;
    private Boolean verified;
    private LocalDateTime createdAt;
    private LocalDateTime verifiedAt;

    public SupervisorRequestResponse() {
    }

    public SupervisorRequestResponse(Long id,
                                     Long studentId,
                                     Long reportId,
                                     String supervisorEmail,
                                     SupervisorRequestStatus status,
                                     Boolean verified,
                                     LocalDateTime createdAt,
                                     LocalDateTime verifiedAt) {
        this.id = id;
        this.studentId = studentId;
        this.reportId = reportId;
        this.supervisorEmail = supervisorEmail;
        this.status = status;
        this.verified = verified;
        this.createdAt = createdAt;
        this.verifiedAt = verifiedAt;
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
}
