package com.eternia.iwmsBackend.supervisor;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SupervisorRequestRepository extends JpaRepository<SupervisorRequest, Long> {
    Optional<SupervisorRequest> findByAccessToken(String accessToken);
    List<SupervisorRequest> findByStudentId(Long studentId);
}
