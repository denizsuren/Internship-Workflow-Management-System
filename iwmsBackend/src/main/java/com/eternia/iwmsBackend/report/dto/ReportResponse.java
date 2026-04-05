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
    private Boolean submitted;
    private LocalDateTime createdAt;

    public ReportResponse() {
    }

    public ReportResponse(Long id, Long studentId, String companyName, LocalDate startDate,
                          LocalDate endDate, Integer attendanceRate, String reportFileName,
                          String status, Boolean submitted, LocalDateTime createdAt) {
        this.id = id;
        this.studentId = studentId;
        this.companyName = companyName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.attendanceRate = attendanceRate;
        this.reportFileName = reportFileName;
        this.status = status;
        this.submitted = submitted;
        this.createdAt = createdAt;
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

    public Boolean getSubmitted() {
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

    public void setStatus(String status) {
        this.status = status;
    }

    public void setSubmitted(Boolean submitted) {
        this.submitted = submitted;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
