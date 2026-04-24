package com.eternia.iwmsBackend.supervisor.dto;

import com.eternia.iwmsBackend.supervisor.SupervisorRequest;
import org.springframework.stereotype.Component;

@Component
public class SupervisorRequestMapper {

    public SupervisorRequestResponse toResponse(SupervisorRequest request) {
        return new SupervisorRequestResponse(
                request.getId(),
                request.getStudentId(),
                request.getReportId(),
                request.getCompanyName(),
                request.getSupervisorEmail(),
                request.getStatus(),
                request.getVerified(),
                request.getCreatedAt(),
                request.getVerifiedAt(),
                request.getTokenExpiresAt(),
                request.getAccessUsedAt(),
                request.getStatusHistory()
        );
    }

    public SupervisorApprovalResponse toApprovalResponse(SupervisorRequest request) {
        return new SupervisorApprovalResponse(
                request.getId(),
                request.getStudentId(),
                request.getReportId(),
                request.getSupervisorEmail(),
                request.getStatus(),
                request.getVerified(),
                request.getCreatedAt(),
                request.getVerifiedAt(),
                request.getAccessToken(),
                request.getOtpCode()
        );
    }
}
