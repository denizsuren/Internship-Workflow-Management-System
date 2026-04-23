package com.eternia.iwmsBackend.report.dto;

public class AssessmentRequest {

    private String decision;
    private String feedback;

    public AssessmentRequest() {
    }

    public AssessmentRequest(String decision, String feedback) {
        this.decision = decision;
        this.feedback = feedback;
    }

    public String getDecision() {
        return decision;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setDecision(String decision) {
        this.decision = decision;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }
}
