package com.eternia.iwmsBackend.supervisor;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SupervisorRequestRepository extends JpaRepository<SupervisorRequest, Long> {
    Optional<SupervisorRequest> findByAccessToken(String accessToken);
}