package com.eternia.iwmsBackend.supervisor;

public class VerifyAccessRequest {

    private String accessToken;
    private String otpCode;

    public VerifyAccessRequest() {
    }

    public VerifyAccessRequest(String accessToken, String otpCode) {
        this.accessToken = accessToken;
        this.otpCode = otpCode;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public String getOtpCode() {
        return otpCode;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public void setOtpCode(String otpCode) {
        this.otpCode = otpCode;
    }
}