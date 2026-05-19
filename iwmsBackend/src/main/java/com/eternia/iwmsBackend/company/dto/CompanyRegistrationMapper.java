package com.eternia.iwmsBackend.company.dto;

import com.eternia.iwmsBackend.company.CompanyRegistration;
import org.springframework.stereotype.Component;

@Component
public class CompanyRegistrationMapper {

    public CompanyRegistrationResponse toResponse(CompanyRegistration registration) {
        return new CompanyRegistrationResponse(
                registration.getId(),
                registration.getCompanyName(),
                registration.getNormalizedDomain(),
                registration.getCompanyAddress(),
                registration.getCity(),
                registration.getWebsite(),
                registration.getCompanySector(),
                registration.getInternshipAvailability(),
                registration.getSupervisorName(),
                registration.getSupervisorEmail(),
                registration.getPhoneNumber(),
                registration.getQualifiedEngineerDeclared(),
                registration.getStatus(),
                registration.getDecisionNote(),
                registration.getReviewedBy(),
                registration.getCreatedAt(),
                registration.getReviewedAt()
        );
    }
}
