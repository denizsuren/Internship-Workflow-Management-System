package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.report.dto.AssessmentRequest;
import com.eternia.iwmsBackend.auth.AuthenticatedUserService;
import com.eternia.iwmsBackend.report.dto.ReportAssessmentRequest;
import com.eternia.iwmsBackend.report.dto.ReportRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class InternshipReportController {

    private final AuthenticatedUserService authenticatedUserService;
    private final InternshipReportService reportService;

    public InternshipReportController(AuthenticatedUserService authenticatedUserService,
                                      InternshipReportService reportService) {
        this.authenticatedUserService = authenticatedUserService;
        this.reportService = reportService;
    }

    @PostMapping
    public ReportResponse createDraft(@RequestBody ReportRequest request, Authentication authentication) {
        return reportService.createDraft(
                request,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @GetMapping
    public List<ReportResponse> getAllReports(Authentication authentication) {
        return reportService.getAllReports(
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @GetMapping("/{id}")
    public ReportResponse getReportById(@PathVariable Long id, Authentication authentication) {
        return reportService.getReportById(
                id,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }



    @GetMapping("/pending-assessments")
    public List<ReportResponse> getPendingAssessments() {
        return reportService.getPendingAssessments();
    }

    @PutMapping("/{id}")
    public ReportResponse updateDraft(@PathVariable Long id,
                                      @RequestBody ReportRequest request,
                                      Authentication authentication) {
        return reportService.updateDraft(
                id,
                request,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @DeleteMapping("/{id}")
    public void deleteReport(@PathVariable Long id, Authentication authentication) {
        reportService.deleteReport(
                id,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @PostMapping("/{id}/submit")
    public ReportResponse submitReport(@PathVariable Long id, Authentication authentication) {
        return reportService.submitReport(
                id,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }

    @PostMapping("/{id}/assessment")
    public ReportResponse assessReport(@PathVariable Long id,
                                       @RequestBody ReportAssessmentRequest request,
                                       Authentication authentication) {
        return reportService.assessReport(
                id,
                request,
                authenticatedUserService.getCurrentUser(authentication)
        );
    }
    @PostMapping("/{id}/assess")
    public ReportResponse assessReport(@PathVariable Long id, @RequestBody AssessmentRequest request) {
        return reportService.assessReport(id, request);
    }
}

