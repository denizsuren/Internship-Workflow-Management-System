package com.eternia.iwmsBackend.company.dto;

import com.eternia.iwmsBackend.company.CompanyRegistrationStatus;

import java.time.LocalDateTime;

public class CompanyRegistrationResponse {

    private Long id;
    private String companyName;
    private String companyDomain;
    private String companyAddress;
    private String city;
    private String website;
    private String companySector;
    private String internshipAvailability;
    private String supervisorName;
    private String supervisorEmail;
    private String phoneNumber;
    private Boolean qualifiedEngineerDeclared;
    private CompanyRegistrationStatus status;
    private String decisionNote;
    private String reviewedBy;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;

    public CompanyRegistrationResponse() {
    }

    public CompanyRegistrationResponse(Long id,
                                       String companyName,
                                       String companyDomain,
                                       String companyAddress,
                                       String city,
                                       String website,
                                       String companySector,
                                       String internshipAvailability,
                                       String supervisorName,
                                       String supervisorEmail,
                                       String phoneNumber,
                                       Boolean qualifiedEngineerDeclared,
                                       CompanyRegistrationStatus status,
                                       String decisionNote,
                                       String reviewedBy,
                                       LocalDateTime createdAt,
                                       LocalDateTime reviewedAt) {
        this.id = id;
        this.companyName = companyName;
        this.companyDomain = companyDomain;
        this.companyAddress = companyAddress;
        this.city = city;
        this.website = website;
        this.companySector = companySector;
        this.internshipAvailability = internshipAvailability;
        this.supervisorName = supervisorName;
        this.supervisorEmail = supervisorEmail;
        this.phoneNumber = phoneNumber;
        this.qualifiedEngineerDeclared = qualifiedEngineerDeclared;
        this.status = status;
        this.decisionNote = decisionNote;
        this.reviewedBy = reviewedBy;
        this.createdAt = createdAt;
        this.reviewedAt = reviewedAt;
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

    public String getCompanyDomain() {
        return companyDomain;
    }

    public void setCompanyDomain(String companyDomain) {
        this.companyDomain = companyDomain;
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
