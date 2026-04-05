package com.eternia.iwmsBackend.auth;

public record LoginRequest(String email, String password) {
}