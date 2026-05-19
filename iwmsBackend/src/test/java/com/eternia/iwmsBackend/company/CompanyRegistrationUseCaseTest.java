package com.eternia.iwmsBackend.company;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationDecisionRequest;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationMapper;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationRequest;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class CompanyRegistrationUseCaseTest {

    private CompanyRegistrationRepository companyRegistrationRepository;
    private CompanyRegistrationMapper companyRegistrationMapper;
    private CompanyRegistrationService companyRegistrationService;

    private User coordinator;
    private User admin;

    @BeforeEach
    void setUp() {
        companyRegistrationRepository = mock(CompanyRegistrationRepository.class);
        companyRegistrationMapper = new CompanyRegistrationMapper();
        companyRegistrationService = new CompanyRegistrationService(
                companyRegistrationRepository,
                companyRegistrationMapper
        );

        coordinator = new User(1L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);
        admin = new User(2L, "Admin User", "admin@iwms.local", "secret", Role.ADMIN, true);
    }

    @Test
    void submitValidCompanyRegistrationCreatesPendingRegistrationWithNormalizedDomain() {
        CompanyRegistrationRequest request = validRequest();

        when(companyRegistrationRepository.findByNormalizedDomain("aselsan.com.tr")).thenReturn(Optional.empty());
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> {
            CompanyRegistration registration = invocation.getArgument(0);
            registration.setId(10L);
            return registration;
        });

        CompanyRegistrationResponse response = companyRegistrationService.submitRegistration(request);

        assertEquals(10L, response.getId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals("aselsan.com.tr", response.getCompanyDomain());
        assertEquals("Ankara Technology Zone", response.getCompanyAddress());
        assertEquals("Ankara", response.getCity());
        assertEquals("https://www.aselsan.com.tr", response.getWebsite());
        assertEquals("Defense Technology", response.getCompanySector());
        assertEquals("Summer 2026 - 2 interns", response.getInternshipAvailability());
        assertEquals("Elif Kaya", response.getSupervisorName());
        assertEquals("elif.kaya@aselsan.com.tr", response.getSupervisorEmail());
        assertEquals("+90 312 000 00 00", response.getPhoneNumber());
        assertTrue(response.getQualifiedEngineerDeclared());
        assertEquals(CompanyRegistrationStatus.PENDING, response.getStatus());
        assertNull(response.getDecisionNote());
        assertNull(response.getReviewedBy());
        assertNotNull(response.getCreatedAt());

        ArgumentCaptor<CompanyRegistration> captor = ArgumentCaptor.forClass(CompanyRegistration.class);
        verify(companyRegistrationRepository).save(captor.capture());

        CompanyRegistration saved = captor.getValue();
        assertNull(saved.getReviewedAt());
        assertEquals("aselsan.com.tr", saved.getNormalizedDomain());
        assertEquals("elif.kaya@aselsan.com.tr", saved.getSupervisorEmail());
        assertEquals(CompanyRegistrationStatus.PENDING, saved.getStatus());
    }

    @Test
    void submitRegistrationNormalizesDomainFromUrlAndAtPrefix() {
        CompanyRegistrationRequest request = validRequest();
        request.setCompanyDomain(" HTTPS://www.ASELSAN.COM.TR/company ");

        when(companyRegistrationRepository.findByNormalizedDomain("aselsan.com.tr")).thenReturn(Optional.empty());
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CompanyRegistrationResponse response = companyRegistrationService.submitRegistration(request);

        assertEquals("aselsan.com.tr", response.getCompanyDomain());

        verify(companyRegistrationRepository).findByNormalizedDomain("aselsan.com.tr");
    }

    @Test
    void submitRegistrationNormalizesOptionalBlankValuesToNull() {
        CompanyRegistrationRequest request = validRequest();
        request.setWebsite("   ");
        request.setCompanySector("   ");
        request.setInternshipAvailability("   ");
        request.setPhoneNumber("   ");

        when(companyRegistrationRepository.findByNormalizedDomain("aselsan.com.tr")).thenReturn(Optional.empty());
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CompanyRegistrationResponse response = companyRegistrationService.submitRegistration(request);

        assertNull(response.getWebsite());
        assertNull(response.getCompanySector());
        assertNull(response.getInternshipAvailability());
        assertNull(response.getPhoneNumber());
    }

    @Test
    void submitRegistrationRejectsMissingRequiredFields() {
        assertBadSubmit(mutatedRequest("companyName", ""), "Company name is required");
        assertBadSubmit(mutatedRequest("companyDomain", ""), "Company domain is required");
        assertBadSubmit(mutatedRequest("companyAddress", ""), "Company address is required");
        assertBadSubmit(mutatedRequest("city", ""), "City is required");
        assertBadSubmit(mutatedRequest("supervisorName", ""), "Supervisor name is required");
        assertBadSubmit(mutatedRequest("supervisorEmail", ""), "Supervisor email is required");

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsMissingQualifiedEngineerDeclaration() {
        CompanyRegistrationRequest request = validRequest();
        request.setQualifiedEngineerDeclared(false);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("A qualified engineer declaration is required", exception.getMessage());

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsPublicCompanyDomain() {
        CompanyRegistrationRequest request = validRequest();
        request.setCompanyDomain("gmail.com");
        request.setSupervisorEmail("mentor@gmail.com");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("Public email domains are not allowed for company registration", exception.getMessage());

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsPublicSupervisorEmailDomain() {
        CompanyRegistrationRequest request = validRequest();
        request.setSupervisorEmail("mentor@gmail.com");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("Public email domains are not allowed for company registration", exception.getMessage());

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsInvalidSupervisorEmail() {
        CompanyRegistrationRequest request = validRequest();
        request.setSupervisorEmail("not-an-email");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("Supervisor email is invalid", exception.getMessage());

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsInvalidCompanyDomain() {
        CompanyRegistrationRequest request = validRequest();
        request.setCompanyDomain("invalid domain");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("Company domain is invalid", exception.getMessage());

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsSupervisorDomainMismatch() {
        CompanyRegistrationRequest request = validRequest();
        request.setCompanyDomain("aselsan.com.tr");
        request.setSupervisorEmail("mentor@havelsan.com.tr");

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("Supervisor email domain must match the company domain", exception.getMessage());

        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsExistingPendingDomain() {
        CompanyRegistrationRequest request = validRequest();
        CompanyRegistration existing = registration(10L, CompanyRegistrationStatus.PENDING);

        when(companyRegistrationRepository.findByNormalizedDomain("aselsan.com.tr")).thenReturn(Optional.of(existing));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("A company registration already exists for this domain", exception.getMessage());

        verify(companyRegistrationRepository).findByNormalizedDomain("aselsan.com.tr");
        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationRejectsExistingApprovedDomain() {
        CompanyRegistrationRequest request = validRequest();
        CompanyRegistration existing = registration(10L, CompanyRegistrationStatus.APPROVED);

        when(companyRegistrationRepository.findByNormalizedDomain("aselsan.com.tr")).thenReturn(Optional.of(existing));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals("A company registration already exists for this domain", exception.getMessage());

        verify(companyRegistrationRepository).findByNormalizedDomain("aselsan.com.tr");
        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void submitRegistrationAllowsRejectedDomainToBeResubmittedAsPending() {
        CompanyRegistrationRequest request = validRequest();
        request.setCompanyName("ASELSAN Updated");
        request.setCompanyAddress("Updated Address");
        request.setCity("Istanbul");
        request.setCompanySector("Software");
        request.setInternshipAvailability("Fall 2026 - 1 intern");
        request.setSupervisorName("Mehmet Yilmaz");
        request.setSupervisorEmail("mehmet.yilmaz@aselsan.com.tr");

        CompanyRegistration existing = registration(10L, CompanyRegistrationStatus.REJECTED);
        existing.setDecisionNote("Missing evidence");
        existing.setReviewedBy("coordinator@iwms.local");
        existing.setReviewedAt(LocalDateTime.of(2026, 5, 19, 10, 0));

        when(companyRegistrationRepository.findByNormalizedDomain("aselsan.com.tr")).thenReturn(Optional.of(existing));
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CompanyRegistrationResponse response = companyRegistrationService.submitRegistration(request);

        assertEquals(10L, response.getId());
        assertEquals("ASELSAN Updated", response.getCompanyName());
        assertEquals("Updated Address", response.getCompanyAddress());
        assertEquals("Istanbul", response.getCity());
        assertEquals("Software", response.getCompanySector());
        assertEquals("Fall 2026 - 1 intern", response.getInternshipAvailability());
        assertEquals("Mehmet Yilmaz", response.getSupervisorName());
        assertEquals("mehmet.yilmaz@aselsan.com.tr", response.getSupervisorEmail());
        assertEquals(CompanyRegistrationStatus.PENDING, response.getStatus());
        assertNull(response.getDecisionNote());
        assertNull(response.getReviewedBy());
        assertNull(response.getReviewedAt());
        assertNotNull(response.getCreatedAt());

        verify(companyRegistrationRepository).save(existing);
    }

    @Test
    void getAllRegistrationsReturnsDescendingRepositoryResults() {
        CompanyRegistration first = registration(1L, CompanyRegistrationStatus.PENDING);
        CompanyRegistration second = registration(2L, CompanyRegistrationStatus.APPROVED);

        when(companyRegistrationRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(first, second));

        List<CompanyRegistrationResponse> responses = companyRegistrationService.getAllRegistrations();

        assertEquals(2, responses.size());
        assertEquals(1L, responses.get(0).getId());
        assertEquals(2L, responses.get(1).getId());

        verify(companyRegistrationRepository).findAllByOrderByCreatedAtDesc();
    }

    @Test
    void getRegistrationByIdReturnsExistingRegistration() {
        CompanyRegistration registration = registration(10L, CompanyRegistrationStatus.PENDING);

        when(companyRegistrationRepository.findById(10L)).thenReturn(Optional.of(registration));

        CompanyRegistrationResponse response = companyRegistrationService.getRegistrationById(10L);

        assertEquals(10L, response.getId());
        assertEquals("ASELSAN", response.getCompanyName());
        assertEquals(CompanyRegistrationStatus.PENDING, response.getStatus());

        verify(companyRegistrationRepository).findById(10L);
    }

    @Test
    void getRegistrationByIdRejectsUnknownId() {
        when(companyRegistrationRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> companyRegistrationService.getRegistrationById(404L)
        );

        assertEquals("Company registration not found", exception.getMessage());

        verify(companyRegistrationRepository).findById(404L);
    }

    @Test
    void approveRegistrationApprovesPendingRegistrationWithReviewerAndDecisionNote() {
        CompanyRegistration registration = registration(10L, CompanyRegistrationStatus.PENDING);
        CompanyRegistrationDecisionRequest decisionRequest = decisionRequest("  Approved after review.  ");

        when(companyRegistrationRepository.findById(10L)).thenReturn(Optional.of(registration));
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CompanyRegistrationResponse response = companyRegistrationService.approveRegistration(
                10L,
                decisionRequest,
                coordinator
        );

        assertEquals(CompanyRegistrationStatus.APPROVED, response.getStatus());
        assertEquals("Approved after review.", response.getDecisionNote());
        assertEquals(coordinator.getEmail(), response.getReviewedBy());
        assertNotNull(response.getReviewedAt());

        assertEquals(CompanyRegistrationStatus.APPROVED, registration.getStatus());
        assertEquals("Approved after review.", registration.getDecisionNote());
        assertEquals(coordinator.getEmail(), registration.getReviewedBy());
        assertNotNull(registration.getReviewedAt());

        verify(companyRegistrationRepository).findById(10L);
        verify(companyRegistrationRepository).save(registration);
    }

    @Test
    void approveRegistrationAllowsNullDecisionNote() {
        CompanyRegistration registration = registration(10L, CompanyRegistrationStatus.PENDING);

        when(companyRegistrationRepository.findById(10L)).thenReturn(Optional.of(registration));
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CompanyRegistrationResponse response = companyRegistrationService.approveRegistration(
                10L,
                null,
                admin
        );

        assertEquals(CompanyRegistrationStatus.APPROVED, response.getStatus());
        assertNull(response.getDecisionNote());
        assertEquals(admin.getEmail(), response.getReviewedBy());

        verify(companyRegistrationRepository).save(registration);
    }

    @Test
    void approveRegistrationRejectsNonPendingRegistration() {
        CompanyRegistration registration = registration(10L, CompanyRegistrationStatus.REJECTED);

        when(companyRegistrationRepository.findById(10L)).thenReturn(Optional.of(registration));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.approveRegistration(10L, decisionRequest("ok"), coordinator)
        );

        assertEquals("Only pending company registrations can be approved", exception.getMessage());

        verify(companyRegistrationRepository).findById(10L);
        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void approveRegistrationRejectsUnknownId() {
        when(companyRegistrationRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> companyRegistrationService.approveRegistration(404L, decisionRequest("ok"), coordinator)
        );

        assertEquals("Company registration not found", exception.getMessage());

        verify(companyRegistrationRepository).findById(404L);
        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void rejectRegistrationRejectsPendingRegistrationWithReviewerAndDecisionNote() {
        CompanyRegistration registration = registration(10L, CompanyRegistrationStatus.PENDING);
        CompanyRegistrationDecisionRequest decisionRequest = decisionRequest("  Company details incomplete.  ");

        when(companyRegistrationRepository.findById(10L)).thenReturn(Optional.of(registration));
        when(companyRegistrationRepository.save(any(CompanyRegistration.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CompanyRegistrationResponse response = companyRegistrationService.rejectRegistration(
                10L,
                decisionRequest,
                coordinator
        );

        assertEquals(CompanyRegistrationStatus.REJECTED, response.getStatus());
        assertEquals("Company details incomplete.", response.getDecisionNote());
        assertEquals(coordinator.getEmail(), response.getReviewedBy());
        assertNotNull(response.getReviewedAt());

        assertEquals(CompanyRegistrationStatus.REJECTED, registration.getStatus());
        assertEquals("Company details incomplete.", registration.getDecisionNote());
        assertEquals(coordinator.getEmail(), registration.getReviewedBy());
        assertNotNull(registration.getReviewedAt());

        verify(companyRegistrationRepository).findById(10L);
        verify(companyRegistrationRepository).save(registration);
    }

    @Test
    void rejectRegistrationRejectsNonPendingRegistration() {
        CompanyRegistration registration = registration(10L, CompanyRegistrationStatus.APPROVED);

        when(companyRegistrationRepository.findById(10L)).thenReturn(Optional.of(registration));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.rejectRegistration(10L, decisionRequest("no"), coordinator)
        );

        assertEquals("Only pending company registrations can be rejected", exception.getMessage());

        verify(companyRegistrationRepository).findById(10L);
        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void rejectRegistrationRejectsUnknownId() {
        when(companyRegistrationRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> companyRegistrationService.rejectRegistration(404L, decisionRequest("no"), coordinator)
        );

        assertEquals("Company registration not found", exception.getMessage());

        verify(companyRegistrationRepository).findById(404L);
        verify(companyRegistrationRepository, never()).save(any(CompanyRegistration.class));
    }

    @Test
    void isApprovedDomainNormalizesDomainAndReturnsRepositoryResult() {
        when(companyRegistrationRepository.existsByNormalizedDomainAndStatus(
                "aselsan.com.tr",
                CompanyRegistrationStatus.APPROVED
        )).thenReturn(true);

        boolean approved = companyRegistrationService.isApprovedDomain("https://www.ASELSAN.com.tr/path");

        assertTrue(approved);

        verify(companyRegistrationRepository).existsByNormalizedDomainAndStatus(
                "aselsan.com.tr",
                CompanyRegistrationStatus.APPROVED
        );
    }

    @Test
    void isApprovedDomainReturnsFalseForNonApprovedDomain() {
        when(companyRegistrationRepository.existsByNormalizedDomainAndStatus(
                "unknown.com",
                CompanyRegistrationStatus.APPROVED
        )).thenReturn(false);

        boolean approved = companyRegistrationService.isApprovedDomain("@unknown.com");

        assertFalse(approved);

        verify(companyRegistrationRepository).existsByNormalizedDomainAndStatus(
                "unknown.com",
                CompanyRegistrationStatus.APPROVED
        );
    }

    private void assertBadSubmit(CompanyRegistrationRequest request, String expectedMessage) {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> companyRegistrationService.submitRegistration(request)
        );

        assertEquals(expectedMessage, exception.getMessage());
    }

    private CompanyRegistrationDecisionRequest decisionRequest(String note) {
        CompanyRegistrationDecisionRequest request = new CompanyRegistrationDecisionRequest();
        request.setDecisionNote(note);
        return request;
    }

    private CompanyRegistrationRequest mutatedRequest(String field, String value) {
        CompanyRegistrationRequest request = validRequest();

        switch (field) {
            case "companyName":
                request.setCompanyName(value);
                break;
            case "companyDomain":
                request.setCompanyDomain(value);
                break;
            case "companyAddress":
                request.setCompanyAddress(value);
                break;
            case "city":
                request.setCity(value);
                break;
            case "supervisorName":
                request.setSupervisorName(value);
                break;
            case "supervisorEmail":
                request.setSupervisorEmail(value);
                break;
            default:
                throw new IllegalArgumentException("Unsupported field: " + field);
        }

        return request;
    }

    private CompanyRegistrationRequest validRequest() {
        CompanyRegistrationRequest request = new CompanyRegistrationRequest();
        request.setCompanyName("  ASELSAN  ");
        request.setCompanyDomain(" @ASELSAN.COM.TR ");
        request.setCompanyAddress("  Ankara Technology Zone  ");
        request.setCity("  Ankara  ");
        request.setWebsite("  https://www.aselsan.com.tr  ");
        request.setCompanySector("  Defense Technology  ");
        request.setInternshipAvailability("  Summer 2026 - 2 interns  ");
        request.setSupervisorName("  Elif Kaya  ");
        request.setSupervisorEmail("  ELIF.KAYA@ASELSAN.COM.TR  ");
        request.setPhoneNumber("  +90 312 000 00 00  ");
        request.setQualifiedEngineerDeclared(true);
        return request;
    }

    private CompanyRegistration registration(Long id, CompanyRegistrationStatus status) {
        CompanyRegistration registration = new CompanyRegistration();
        registration.setId(id);
        registration.setCompanyName("ASELSAN");
        registration.setNormalizedDomain("aselsan.com.tr");
        registration.setCompanyAddress("Ankara Technology Zone");
        registration.setCity("Ankara");
        registration.setWebsite("https://www.aselsan.com.tr");
        registration.setCompanySector("Defense Technology");
        registration.setInternshipAvailability("Summer 2026 - 2 interns");
        registration.setSupervisorName("Elif Kaya");
        registration.setSupervisorEmail("elif.kaya@aselsan.com.tr");
        registration.setPhoneNumber("+90 312 000 00 00");
        registration.setQualifiedEngineerDeclared(true);
        registration.setStatus(status);
        registration.setCreatedAt(LocalDateTime.of(2026, 5, 19, 10, 0));
        return registration;
    }
}
