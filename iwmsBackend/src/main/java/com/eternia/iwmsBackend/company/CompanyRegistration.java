package com.eternia.iwmsBackend.company;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "company_registrations")
public class CompanyRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;

    @Column(nullable = false, unique = true)
    private String normalizedDomain;

    private String companyAddress;

    private String city;

    private String website;

    private String companySector;

    private String internshipAvailability;

    private String supervisorName;

    private String supervisorEmail;

    private String phoneNumber;

    private Boolean qualifiedEngineerDeclared;

    @Enumerated(EnumType.STRING)
    private CompanyRegistrationStatus status;

    @Column(length = 1000)
    private String decisionNote;

    private String reviewedBy;

    private LocalDateTime createdAt;

    private LocalDateTime reviewedAt;

    public CompanyRegistration() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getNormalizedDomain() {
        return normalizedDomain;
    }

    public void setNormalizedDomain(String normalizedDomain) {
        this.normalizedDomain = normalizedDomain;
    }

    public String getCompanyAddress() {
        return companyAddress;
    }

    public void setCompanyAddress(String companyAddress) {
        this.companyAddress = companyAddress;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public String getCompanySector() {
        return companySector;
    }

    public void setCompanySector(String companySector) {
        this.companySector = companySector;
    }

    public String getInternshipAvailability() {
        return internshipAvailability;
    }

    public void setInternshipAvailability(String internshipAvailability) {
        this.internshipAvailability = internshipAvailability;
    }

    

    

    

    

    public String getSupervisorName() {
        return supervisorName;
    }

    public void setSupervisorName(String supervisorName) {
        this.supervisorName = supervisorName;
    }

    public String getSupervisorEmail() {
        return supervisorEmail;
    }

    public void setSupervisorEmail(String supervisorEmail) {
        this.supervisorEmail = supervisorEmail;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public Boolean getQualifiedEngineerDeclared() {
        return qualifiedEngineerDeclared;
    }

    public void setQualifiedEngineerDeclared(Boolean qualifiedEngineerDeclared) {
        this.qualifiedEngineerDeclared = qualifiedEngineerDeclared;
    }

    public CompanyRegistrationStatus getStatus() {
        return status;
    }

    public void setStatus(CompanyRegistrationStatus status) {
        this.status = status;
    }

    public String getDecisionNote() {
        return decisionNote;
    }

    public void setDecisionNote(String decisionNote) {
        this.decisionNote = decisionNote;
    }

    public String getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(String reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }
}
