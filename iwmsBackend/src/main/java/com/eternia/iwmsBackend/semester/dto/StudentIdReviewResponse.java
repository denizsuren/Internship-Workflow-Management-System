package com.eternia.iwmsBackend.semester.dto;

import java.util.List;

public class StudentIdReviewResponse {

    private int totalEntries;
    private List<Long> validStudentIds;
    private List<Long> invalidStudentIds;
    private List<String> malformedEntries;

    public StudentIdReviewResponse() {
    }

    public StudentIdReviewResponse(int totalEntries,
                                   List<Long> validStudentIds,
                                   List<Long> invalidStudentIds,
                                   List<String> malformedEntries) {
        this.totalEntries = totalEntries;
        this.validStudentIds = validStudentIds;
        this.invalidStudentIds = invalidStudentIds;
        this.malformedEntries = malformedEntries;
    }

    public int getTotalEntries() {
        return totalEntries;
    }

    public void setTotalEntries(int totalEntries) {
        this.totalEntries = totalEntries;
    }

    public List<Long> getValidStudentIds() {
        return validStudentIds;
    }

    public void setValidStudentIds(List<Long> validStudentIds) {
        this.validStudentIds = validStudentIds;
    }

    public List<Long> getInvalidStudentIds() {
        return invalidStudentIds;
    }

    public void setInvalidStudentIds(List<Long> invalidStudentIds) {
        this.invalidStudentIds = invalidStudentIds;
    }

    public List<String> getMalformedEntries() {
        return malformedEntries;
    }

    public void setMalformedEntries(List<String> malformedEntries) {
        this.malformedEntries = malformedEntries;
    }
}
