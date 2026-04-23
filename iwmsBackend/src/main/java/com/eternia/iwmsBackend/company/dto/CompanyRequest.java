package com.eternia.iwmsBackend.company.dto;

public class CompanyRequest {

    private Long registeredByStudentId;
    private String companyName;
    private String companyEmail;
    private String phoneNumber;
    private String address;

    public CompanyRequest() {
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

    public void setRegisteredByStudentId(Long registeredByStudentId) {
        this.registeredByStudentId = registeredByStudentId;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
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
}
