package com.eternia.iwmsBackend.company.dto;

import java.time.LocalDateTime;

public class CompanyResponse {

    private Long id;
    private Long registeredByStudentId;
    private String companyName;
    private String companyEmail;
    private String phoneNumber;
    private String address;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;

    public CompanyResponse() {
    }

    public CompanyResponse(Long id, Long registeredByStudentId, String companyName, String companyEmail,
                           String phoneNumber, String address, String status,
                           LocalDateTime createdAt, LocalDateTime reviewedAt) {
        this.id = id;
        this.registeredByStudentId = registeredByStudentId;
        this.companyName = companyName;
        this.companyEmail = companyEmail;
        this.phoneNumber = phoneNumber;
        this.address = address;
        this.status = status;
        this.createdAt = createdAt;
        this.reviewedAt = reviewedAt;
    }

    public Long getId() {
        return id;
    }

    public Long getRegisteredByStudentId() {
        return registeredByStudentId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public String getCompanyEmail() {
        return companyEmail;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public String getAddress() {
        return address;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }
}
