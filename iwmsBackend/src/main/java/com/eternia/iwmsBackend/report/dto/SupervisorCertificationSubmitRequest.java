package com.eternia.iwmsBackend.report.dto;

public class SupervisorCertificationSubmitRequest {

    private String accessToken;
    private String internshipResultSummary;
    private String reportEvaluationSummary;
    private String supervisorComments;
    private String certificationMethod;
    private String signedDocumentName;

    public SupervisorCertificationSubmitRequest() {
    }

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getInternshipResultSummary() {
        return internshipResultSummary;
    }

    public void setInternshipResultSummary(String internshipResultSummary) {
        this.internshipResultSummary = internshipResultSummary;
    }

    public String getReportEvaluationSummary() {
        return reportEvaluationSummary;
    }

    public void setReportEvaluationSummary(String reportEvaluationSummary) {
        this.reportEvaluationSummary = reportEvaluationSummary;
    }

    public String getSupervisorComments() {
        return supervisorComments;
    }

    public void setSupervisorComments(String supervisorComments) {
        this.supervisorComments = supervisorComments;
    }

    public String getCertificationMethod() {
        return certificationMethod;
    }

    public void setCertificationMethod(String certificationMethod) {
        this.certificationMethod = certificationMethod;
    }

    public String getSignedDocumentName() {
        return signedDocumentName;
    }

    public void setSignedDocumentName(String signedDocumentName) {
        this.signedDocumentName = signedDocumentName;
    }
}
