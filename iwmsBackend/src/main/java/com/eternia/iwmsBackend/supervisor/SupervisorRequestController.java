package com.eternia.iwmsBackend.supervisor;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/supervisor-requests")
@CrossOrigin(origins = "http://localhost:5173")
public class SupervisorRequestController {

    private final SupervisorRequestService requestService;

    public SupervisorRequestController(SupervisorRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    public SupervisorRequest createRequest(@RequestBody SupervisorRequest request) {
        return requestService.createRequest(request);
    }

    @GetMapping
    public List<SupervisorRequest> getAllRequests() {
        return requestService.getAllRequests();
    }

    @GetMapping("/{id}")
    public SupervisorRequest getRequestById(@PathVariable Long id) {
        return requestService.getRequestById(id);
    }

    @PostMapping("/{id}/approve")
    public SupervisorRequest approveRequest(@PathVariable Long id) {
        return requestService.approveRequest(id);
    }

    @PostMapping("/{id}/reject")
    public SupervisorRequest rejectRequest(@PathVariable Long id) {
        return requestService.rejectRequest(id);
    }

    @DeleteMapping("/{id}")
    public void deleteRequest(@PathVariable Long id) {
        requestService.deleteRequest(id);
    }

    @PostMapping("/verify")
    public SupervisorRequest verifyAccess(@RequestBody VerifyAccessRequest verifyRequest) {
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
