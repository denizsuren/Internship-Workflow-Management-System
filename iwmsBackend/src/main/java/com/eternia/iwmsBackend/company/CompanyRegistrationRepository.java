package com.eternia.iwmsBackend.company;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CompanyRegistrationRepository extends JpaRepository<CompanyRegistration, Long> {
    List<CompanyRegistration> findAllByOrderByCreatedAtDesc();

    Optional<CompanyRegistration> findByNormalizedDomain(String normalizedDomain);

    boolean existsByNormalizedDomainAndStatus(String normalizedDomain, CompanyRegistrationStatus status);
}
