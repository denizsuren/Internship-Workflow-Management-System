package com.eternia.iwmsBackend.company;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "companies")
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long registeredByStudentId;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false, unique = true)
    private String normalizedName;

    @Column(nullable = false)
    private String companyEmail;

    private String phoneNumber;

    private String address;

    @Enumerated(EnumType.STRING)
    private CompanyStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime reviewedAt;

    public Company() {
    }

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = CompanyStatus.PENDING;
        }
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

    public String getNormalizedName() {
        return normalizedName;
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

    public CompanyStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setRegisteredByStudentId(Long registeredByStudentId) {
        this.registeredByStudentId = registeredByStudentId;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public void setNormalizedName(String normalizedName) {
        this.normalizedName = normalizedName;
    }

    public void setCompanyEmail(String companyEmail) {
        this.companyEmail = companyEmail;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setStatus(CompanyStatus status) {
        this.status = status;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }
}
