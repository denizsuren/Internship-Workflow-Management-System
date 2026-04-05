package com.eternia.iwmsBackend.semester;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "internship_semesters")
public class InternshipSemester {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String semesterName;

    private String academicYear;

    private LocalDate startDate;

    private LocalDate endDate;

    private LocalDate submissionDeadline;

    @Enumerated(EnumType.STRING)
    private SemesterStatus status;

    private LocalDateTime createdAt;

    public InternshipSemester() {
    }

    public InternshipSemester(Long id, String semesterName, String academicYear, LocalDate startDate,
                              LocalDate endDate, LocalDate submissionDeadline,
                              SemesterStatus status, LocalDateTime createdAt) {
        this.id = id;
        this.semesterName = semesterName;
        this.academicYear = academicYear;
        this.startDate = startDate;
        this.endDate = endDate;
        this.submissionDeadline = submissionDeadline;
        this.status = status;
        this.createdAt = createdAt;
    }

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();

        if (this.status == null) {
            this.status = SemesterStatus.ACTIVE;
        }
    }

    public Long getId() {
        return id;
    }

    public String getSemesterName() {
        return semesterName;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LocalDate getSubmissionDeadline() {
        return submissionDeadline;
    }

    public SemesterStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setSemesterName(String semesterName) {
        this.semesterName = semesterName;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public void setSubmissionDeadline(LocalDate submissionDeadline) {
        this.submissionDeadline = submissionDeadline;
    }

    public void setStatus(SemesterStatus status) {
        this.status = status;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}