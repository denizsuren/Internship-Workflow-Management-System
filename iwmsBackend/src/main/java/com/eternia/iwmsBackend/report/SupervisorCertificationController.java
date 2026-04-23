package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.report.dto.SupervisorCertificationContextResponse;
import com.eternia.iwmsBackend.report.dto.SupervisorCertificationSubmitRequest;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/supervisor-certification")
@CrossOrigin(origins = "http://localhost:5173")
public class SupervisorCertificationController {

    private final SupervisorCertificationService supervisorCertificationService;

    public SupervisorCertificationController(SupervisorCertificationService supervisorCertificationService) {
        this.supervisorCertificationService = supervisorCertificationService;
    }

    @GetMapping("/context")
    public SupervisorCertificationContextResponse getCertificationContext(@RequestParam String token) {
        return supervisorCertificationService.getCertificationContext(token);
    }

    @PostMapping("/submit")
    public SupervisorCertificationContextResponse submitCertification(
            @RequestBody SupervisorCertificationSubmitRequest request) {
        return supervisorCertificationService.submitCertification(request);
    }
}
