package com.eternia.iwmsBackend.auth;

public class LoginResponse {

    private Long userId;
    private String fullName;
    private String role;
    private String message;

    public LoginResponse() {
    }

    public LoginResponse(Long userId, String fullName, String role, String message) {
        this.userId = userId;
        this.fullName = fullName;
        this.role = role;
        this.message = message;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getRole() {
        return role;
    }

    public String getMessage() {
        return message;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}