package com.eternia.iwmsBackend.supervisor;

import com.eternia.iwmsBackend.auth.AuthenticatedUserService;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorApprovalResponse;
import com.eternia.iwmsBackend.supervisor.dto.SupervisorRequestResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/supervisor-requests")
@CrossOrigin(origins = "http://localhost:5173")
public class SupervisorRequestController {

    private final AuthenticatedUserService authenticatedUserService;
    private final SupervisorRequestService requestService;

    public SupervisorRequestController(AuthenticatedUserService authenticatedUserService,
                                       SupervisorRequestService requestService) {
        this.authenticatedUserService = authenticatedUserService;
        this.requestService = requestService;
    }

    @PostMapping
    public SupervisorRequestResponse createRequest(@RequestBody SupervisorRequest request,
                                                   Authentication authentication) {
        return requestService.createRequest(
                request,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @GetMapping
    public List<SupervisorRequestResponse> getAllRequests(Authentication authentication) {
        return requestService.getAllRequests(
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @GetMapping("/{id}")
    public SupervisorRequestResponse getRequestById(@PathVariable Long id,
                                                    Authentication authentication) {
        return requestService.getRequestById(
                id,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @PostMapping("/{id}/approve")
    public SupervisorApprovalResponse approveRequest(@PathVariable Long id) {
        return requestService.approveRequest(id);
    }

    @PostMapping("/{id}/reject")
    public SupervisorRequestResponse rejectRequest(@PathVariable Long id) {
        return requestService.rejectRequest(id);
    }

    @DeleteMapping("/{id}")
    public void deleteRequest(@PathVariable Long id, Authentication authentication) {
        requestService.deleteRequest(
                id,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @PostMapping("/verify")
    public SupervisorRequestResponse verifyAccess(@RequestBody VerifyAccessRequest verifyRequest) {
        return requestService.verifyAccess(verifyRequest);
    }

    @GetMapping("/access/{token}")
    public SupervisorAccessContextResponse getAccessContext(@PathVariable String token) {
        return requestService.getAccessContext(token);
    }

    @PostMapping("/access/{token}/certify")
    public SupervisorAccessContextResponse submitCertification(@PathVariable String token,
                                                              @RequestBody CertificationSubmissionRequest request) {
        return requestService.submitCertification(token, request);
    }
}

