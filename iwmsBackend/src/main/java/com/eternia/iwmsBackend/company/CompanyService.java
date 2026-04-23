package com.eternia.iwmsBackend.company;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.company.dto.CompanyRequest;
import com.eternia.iwmsBackend.company.dto.CompanyResponse;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    public CompanyResponse registerCompany(CompanyRequest request) {
        if (request.getRegisteredByStudentId() == null) {
            throw new BadRequestException("Student id is required");
        }
        if (request.getCompanyName() == null || request.getCompanyName().isBlank()) {
            throw new BadRequestException("Company name is required");
        }
        if (request.getCompanyEmail() == null || request.getCompanyEmail().isBlank()) {
            throw new BadRequestException("Company email is required");
        }

        String normalizedName = normalizeName(request.getCompanyName());
        companyRepository.findByNormalizedName(normalizedName).ifPresent(existing -> {
            throw new BadRequestException("A company with the same name already exists");
        });

        Company company = new Company();
        company.setRegisteredByStudentId(request.getRegisteredByStudentId());
        company.setCompanyName(request.getCompanyName().trim());
        company.setNormalizedName(normalizedName);
        company.setCompanyEmail(request.getCompanyEmail().trim());
        company.setPhoneNumber(request.getPhoneNumber());
        company.setAddress(request.getAddress());
        company.setStatus(CompanyStatus.PENDING);

        return toResponse(companyRepository.save(company));
    }

    public List<CompanyResponse> getAllCompanies() {
        return companyRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CompanyResponse approveCompany(Long id) {
        Company company = getCompanyEntity(id);
        company.setStatus(CompanyStatus.APPROVED);
        company.setReviewedAt(LocalDateTime.now());
        return toResponse(companyRepository.save(company));
    }

    public CompanyResponse rejectCompany(Long id) {
        Company company = getCompanyEntity(id);
        company.setStatus(CompanyStatus.REJECTED);
        company.setReviewedAt(LocalDateTime.now());
        return toResponse(companyRepository.save(company));
    }

    private Company getCompanyEntity(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
    }

    private CompanyResponse toResponse(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getRegisteredByStudentId(),
                company.getCompanyName(),
                company.getCompanyEmail(),
                company.getPhoneNumber(),
                company.getAddress(),
                company.getStatus() != null ? company.getStatus().name() : null,
                company.getCreatedAt(),
                company.getReviewedAt()
        );
    }

    private String normalizeName(String value) {
        return value.trim()
                .replaceAll("\\s+", " ")
                .toLowerCase(Locale.ROOT);
    }
}
