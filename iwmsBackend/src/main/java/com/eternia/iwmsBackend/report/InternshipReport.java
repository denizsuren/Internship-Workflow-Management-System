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

    @Enumerated(EnumType.STRING)
    private ReportStatus status;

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

    public ReportStatus getStatus() {
        return status;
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

    public void setStatus(ReportStatus status) {
        this.status = status;
    }

    public void setSubmitted(Boolean submitted) {
        this.submitted = submitted;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}