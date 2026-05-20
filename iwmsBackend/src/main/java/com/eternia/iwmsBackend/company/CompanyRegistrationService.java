package com.eternia.iwmsBackend.company;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationDecisionRequest;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationMapper;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationRequest;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationResponse;
import com.eternia.iwmsBackend.user.User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class CompanyRegistrationService {

    private static final Set<String> PUBLIC_DOMAINS = Set.of(
            "gmail.com",
            "hotmail.com",
            "outlook.com",
            "yahoo.com"
    );

    private final CompanyRegistrationRepository companyRegistrationRepository;
    private final CompanyRegistrationMapper companyRegistrationMapper;

    public CompanyRegistrationService(CompanyRegistrationRepository companyRegistrationRepository,
                                      CompanyRegistrationMapper companyRegistrationMapper) {
        this.companyRegistrationRepository = companyRegistrationRepository;
        this.companyRegistrationMapper = companyRegistrationMapper;
    }

    public CompanyRegistrationResponse submitRegistration(CompanyRegistrationRequest request) {
        validateRequest(request);

        String normalizedDomain = normalizeDomain(request.getCompanyDomain());
        String supervisorDomain = extractDomain(request.getSupervisorEmail());

        if (!normalizedDomain.equals(supervisorDomain)) {
            throw new BadRequestException("Supervisor email domain must match the company domain");
        }

        CompanyRegistration registration = companyRegistrationRepository.findByNormalizedDomain(normalizedDomain)
                .map(existing -> updateRejectedRegistration(existing, request, normalizedDomain))
                .orElseGet(() -> createRegistration(request, normalizedDomain));

        return companyRegistrationMapper.toResponse(companyRegistrationRepository.save(registration));
    }

    public List<CompanyRegistrationResponse> getAllRegistrations() {
        return companyRegistrationRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(companyRegistrationMapper::toResponse)
                .toList();
    }

    public CompanyRegistrationResponse getRegistrationById(Long id) {
        return companyRegistrationMapper.toResponse(findRegistration(id));
    }

    public CompanyRegistrationResponse approveRegistration(Long id,
                                                           CompanyRegistrationDecisionRequest decisionRequest,
                                                           User reviewer) {
        CompanyRegistration registration = findRegistration(id);

        if (registration.getStatus() != CompanyRegistrationStatus.PENDING) {
            throw new BadRequestException("Only pending company registrations can be approved");
        }

        registration.setStatus(CompanyRegistrationStatus.APPROVED);
        registration.setDecisionNote(normalizeDecisionNote(decisionRequest));
        registration.setReviewedBy(reviewer.getEmail());
        registration.setReviewedAt(LocalDateTime.now());

        return companyRegistrationMapper.toResponse(companyRegistrationRepository.save(registration));
    }

    public CompanyRegistrationResponse rejectRegistration(Long id,
                                                          CompanyRegistrationDecisionRequest decisionRequest,
                                                          User reviewer) {
        CompanyRegistration registration = findRegistration(id);

        if (registration.getStatus() != CompanyRegistrationStatus.PENDING) {
            throw new BadRequestException("Only pending company registrations can be rejected");
        }

        registration.setStatus(CompanyRegistrationStatus.REJECTED);
        registration.setDecisionNote(normalizeDecisionNote(decisionRequest));
        registration.setReviewedBy(reviewer.getEmail());
        registration.setReviewedAt(LocalDateTime.now());

        return companyRegistrationMapper.toResponse(companyRegistrationRepository.save(registration));
    }

    public boolean isApprovedDomain(String domain) {
        return companyRegistrationRepository.existsByNormalizedDomainAndStatus(
                normalizeDomain(domain),
                CompanyRegistrationStatus.APPROVED
        );
    }

    private CompanyRegistration updateRejectedRegistration(CompanyRegistration existing,
                                                           CompanyRegistrationRequest request,
                                                           String normalizedDomain) {
        if (existing.getStatus() != CompanyRegistrationStatus.REJECTED) {
            throw new BadRequestException("A company registration already exists for this domain");
        }

        applyRequest(existing, request, normalizedDomain);
        existing.setStatus(CompanyRegistrationStatus.PENDING);
        existing.setDecisionNote(null);
        existing.setReviewedBy(null);
        existing.setReviewedAt(null);
        existing.setCreatedAt(LocalDateTime.now());

        return existing;
    }

    private CompanyRegistration createRegistration(CompanyRegistrationRequest request, String normalizedDomain) {
        CompanyRegistration registration = new CompanyRegistration();
        registration.setId(null);
        applyRequest(registration, request, normalizedDomain);
        registration.setStatus(CompanyRegistrationStatus.PENDING);
        registration.setDecisionNote(null);
        registration.setReviewedBy(null);
        registration.setReviewedAt(null);
        registration.setCreatedAt(LocalDateTime.now());

        return registration;
    }

    private void applyRequest(CompanyRegistration registration,
                              CompanyRegistrationRequest request,
                              String normalizedDomain) {
        registration.setCompanyName(request.getCompanyName().trim());
        registration.setNormalizedDomain(normalizedDomain);
        registration.setCompanyAddress(request.getCompanyAddress().trim());
        registration.setCity(request.getCity().trim());
        registration.setWebsite(normalizeOptionalValue(request.getWebsite()));
        registration.setCompanySector(normalizeOptionalValue(request.getCompanySector()));
        registration.setInternshipAvailability(normalizeOptionalValue(request.getInternshipAvailability()));
        registration.setSupervisorName(request.getSupervisorName().trim());
        registration.setSupervisorEmail(request.getSupervisorEmail().trim().toLowerCase(Locale.ROOT));
        registration.setPhoneNumber(normalizeOptionalValue(request.getPhoneNumber()));
        registration.setQualifiedEngineerDeclared(Boolean.TRUE.equals(request.getQualifiedEngineerDeclared()));
    }

    private void validateRequest(CompanyRegistrationRequest request) {
        if (request.getCompanyName() == null || request.getCompanyName().isBlank()) {
            throw new BadRequestException("Company name is required");
        }

        if (request.getCompanyDomain() == null || request.getCompanyDomain().isBlank()) {
            throw new BadRequestException("Company domain is required");
        }

        if (request.getCompanyAddress() == null || request.getCompanyAddress().isBlank()) {
            throw new BadRequestException("Company address is required");
        }

        if (request.getCity() == null || request.getCity().isBlank()) {
            throw new BadRequestException("City is required");
        }

        if (request.getSupervisorName() == null || request.getSupervisorName().isBlank()) {
            throw new BadRequestException("Supervisor name is required");
        }

        if (request.getSupervisorEmail() == null || request.getSupervisorEmail().isBlank()) {
            throw new BadRequestException("Supervisor email is required");
        }

        if (!Boolean.TRUE.equals(request.getQualifiedEngineerDeclared())) {
            throw new BadRequestException("A qualified engineer declaration is required");
        }

        String normalizedDomain = normalizeDomain(request.getCompanyDomain());
        String supervisorDomain = extractDomain(request.getSupervisorEmail());

        if (PUBLIC_DOMAINS.contains(normalizedDomain) || PUBLIC_DOMAINS.contains(supervisorDomain)) {
            throw new BadRequestException("Public email domains are not allowed for company registration");
        }
    }

    private CompanyRegistration findRegistration(Long id) {
        return companyRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company registration not found"));
    }

    private String normalizeDecisionNote(CompanyRegistrationDecisionRequest decisionRequest) {
        if (decisionRequest == null || decisionRequest.getDecisionNote() == null) {
            return null;
        }

        String note = decisionRequest.getDecisionNote().trim();
        return note.isEmpty() ? null : note;
    }

    private String normalizeOptionalValue(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String extractDomain(String email) {
        if (email == null || email.isBlank() || !email.contains("@")) {
            throw new BadRequestException("Supervisor email is invalid");
        }

        return email.substring(email.indexOf("@") + 1).trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeDomain(String rawDomain) {
        if (rawDomain == null || rawDomain.isBlank()) {
            throw new BadRequestException("Company domain is invalid");
        }

        String normalized = rawDomain.trim().toLowerCase(Locale.ROOT);

        if (normalized.startsWith("http://")) {
            normalized = normalized.substring(7);
        } else if (normalized.startsWith("https://")) {
            normalized = normalized.substring(8);
        }

        if (normalized.startsWith("www.")) {
            normalized = normalized.substring(4);
        }

        if (normalized.startsWith("@")) {
            normalized = normalized.substring(1);
        }

        int slashIndex = normalized.indexOf('/');
        if (slashIndex >= 0) {
            normalized = normalized.substring(0, slashIndex);
        }

        if (normalized.isBlank() || normalized.contains(" ")) {
            throw new BadRequestException("Company domain is invalid");
        }

        if (!normalized.contains(".")) {
            throw new BadRequestException("Company domain is invalid");
        }

        return normalized;
    }
}
