package com.eternia.iwmsBackend.company;

import com.eternia.iwmsBackend.auth.AuthenticatedUserService;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationDecisionRequest;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationRequest;
import com.eternia.iwmsBackend.company.dto.CompanyRegistrationResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/company-registrations")
@CrossOrigin(origins = "http://localhost:5173")
public class CompanyRegistrationController {

    private final AuthenticatedUserService authenticatedUserService;
    private final CompanyRegistrationService companyRegistrationService;

    public CompanyRegistrationController(AuthenticatedUserService authenticatedUserService,
                                         CompanyRegistrationService companyRegistrationService) {
        this.authenticatedUserService = authenticatedUserService;
        this.companyRegistrationService = companyRegistrationService;
    }

    @PostMapping("/public")
    public CompanyRegistrationResponse submitRegistration(@RequestBody CompanyRegistrationRequest request) {
        return companyRegistrationService.submitRegistration(request);
    }

    @GetMapping
    public List<CompanyRegistrationResponse> getAllRegistrations() {
        return companyRegistrationService.getAllRegistrations();
    }

    @GetMapping("/{id}")
    public CompanyRegistrationResponse getRegistrationById(@PathVariable Long id) {
        return companyRegistrationService.getRegistrationById(id);
    }

    @PostMapping("/{id}/approve")
    public CompanyRegistrationResponse approveRegistration(@PathVariable Long id,
                                                           @RequestBody(required = false) CompanyRegistrationDecisionRequest decisionRequest,
                                                           Authentication authentication) {
        return companyRegistrationService.approveRegistration(
                id,
                decisionRequest,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @PostMapping("/{id}/reject")
    public CompanyRegistrationResponse rejectRegistration(@PathVariable Long id,
                                                          @RequestBody(required = false) CompanyRegistrationDecisionRequest decisionRequest,
                                                          Authentication authentication) {
        return companyRegistrationService.rejectRegistration(
                id,
                decisionRequest,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }
}
