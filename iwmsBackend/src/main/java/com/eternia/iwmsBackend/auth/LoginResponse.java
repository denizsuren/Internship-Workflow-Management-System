package com.eternia.iwmsBackend.auth;

public record LoginResponse(Long userId, String fullName, String role, String message) {
}