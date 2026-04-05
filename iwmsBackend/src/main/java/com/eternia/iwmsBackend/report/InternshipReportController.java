package com.eternia.iwmsBackend.report;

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
    public InternshipReport createDraft(@RequestBody InternshipReport report) {
        return reportService.createDraft(report);
    }

    @GetMapping
    public List<InternshipReport> getAllReports() {
        return reportService.getAllReports();
    }

    @GetMapping("/{id}")
    public InternshipReport getReportById(@PathVariable Long id) {
        return reportService.getReportById(id);
    }

    @PutMapping("/{id}")
    public InternshipReport updateDraft(@PathVariable Long id, @RequestBody InternshipReport report) {
        return reportService.updateDraft(id, report);
    }

    @DeleteMapping("/{id}")
    public void deleteReport(@PathVariable Long id) {
        reportService.deleteReport(id);
    }

    @PostMapping("/{id}/submit")
    public InternshipReport submitReport(@PathVariable Long id) {
        return reportService.submitReport(id);
    }
}