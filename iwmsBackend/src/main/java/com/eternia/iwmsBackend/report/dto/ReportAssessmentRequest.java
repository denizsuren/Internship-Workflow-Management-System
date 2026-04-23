package com.eternia.iwmsBackend.report.dto;

public class ReportAssessmentRequest {

    private String decision;
    private String feedback;

    public ReportAssessmentRequest() {
    }

    public String getDecision() {
        return decision;
    }

    public void setDecision(String decision) {
        this.decision = decision;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }
}
