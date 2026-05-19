package com.eternia.iwmsBackend.semester.dto;

public class StudentIdReviewRequest {

    private String studentIds;

    public StudentIdReviewRequest() {
    }

    public StudentIdReviewRequest(String studentIds) {
        this.studentIds = studentIds;
    }

    public String getStudentIds() {
        return studentIds;
    }

    public void setStudentIds(String studentIds) {
        this.studentIds = studentIds;
    }
}
