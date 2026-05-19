package com.eternia.iwmsBackend.company.dto;

public class CompanyRegistrationRequest {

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

    public CompanyRegistrationRequest() {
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
}
