package com.eternia.iwmsBackend.company;

import com.eternia.iwmsBackend.company.dto.CompanyRequest;
import com.eternia.iwmsBackend.company.dto.CompanyResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
@CrossOrigin(origins = "http://localhost:5173")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @PostMapping
    public CompanyResponse registerCompany(@RequestBody CompanyRequest request) {
        return companyService.registerCompany(request);
    }

    @GetMapping
    public List<CompanyResponse> getAllCompanies() {
        return companyService.getAllCompanies();
    }

    @PostMapping("/{id}/approve")
    public CompanyResponse approveCompany(@PathVariable Long id) {
        return companyService.approveCompany(id);
    }

    @PostMapping("/{id}/reject")
    public CompanyResponse rejectCompany(@PathVariable Long id) {
        return companyService.rejectCompany(id);
    }
}
