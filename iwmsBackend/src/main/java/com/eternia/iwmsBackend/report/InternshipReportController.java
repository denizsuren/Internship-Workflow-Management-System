package com.eternia.iwmsBackend.report;

import com.eternia.iwmsBackend.report.dto.AssessmentRequest;
import com.eternia.iwmsBackend.report.dto.ReportRequest;
import com.eternia.iwmsBackend.report.dto.ReportResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class InternshipReportController {

    private final InternshipReportService reportService;

    public InternshipReportController(InternshipReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    public ReportResponse createDraft(@RequestBody ReportRequest request) {
        return reportService.createDraft(request);
    }

    @GetMapping
    public List<ReportResponse> getAllReports() {
        return reportService.getAllReports();
    }

    @GetMapping("/{id}")
    public ReportResponse getReportById(@PathVariable Long id) {
        return reportService.getReportById(id);
    }

    @GetMapping("/pending-assessments")
    public List<ReportResponse> getPendingAssessments() {
        return reportService.getPendingAssessments();
    }

    @PutMapping("/{id}")
    public ReportResponse updateDraft(@PathVariable Long id, @RequestBody ReportRequest request) {
        return reportService.updateDraft(id, request);
    }

    @DeleteMapping("/{id}")
    public void deleteReport(@PathVariable Long id) {
        reportService.deleteReport(id);
    }

    @PostMapping("/{id}/submit")
    public ReportResponse submitReport(@PathVariable Long id) {
        return reportService.submitReport(id);
    }

    @PostMapping("/{id}/assess")
    public ReportResponse assessReport(@PathVariable Long id, @RequestBody AssessmentRequest request) {
        return reportService.assessReport(id, request);
    }
}
