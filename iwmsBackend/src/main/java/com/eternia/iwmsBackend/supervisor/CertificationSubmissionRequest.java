package com.eternia.iwmsBackend.supervisor;

public class CertificationSubmissionRequest {

    private String evaluation;
    private String comments;
    private String signature;

    public CertificationSubmissionRequest() {
    }

    public CertificationSubmissionRequest(String evaluation, String comments, String signature) {
        this.evaluation = evaluation;
        this.comments = comments;
        this.signature = signature;
    }

    public String getEvaluation() {
        return evaluation;
    }

    public String getComments() {
        return comments;
    }

    public String getSignature() {
        return signature;
    }

    public void setEvaluation(String evaluation) {
        this.evaluation = evaluation;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public void setSignature(String signature) {
        this.signature = signature;
    }
}
