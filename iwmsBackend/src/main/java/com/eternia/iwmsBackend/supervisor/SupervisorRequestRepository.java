package com.eternia.iwmsBackend.supervisor;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SupervisorRequestRepository extends JpaRepository<SupervisorRequest, Long> {
    List<SupervisorRequest> findAllByStudentId(Long studentId);

    Optional<SupervisorRequest> findByIdAndStudentId(Long id, Long studentId);

    Optional<SupervisorRequest> findByAccessToken(String accessToken);
    List<SupervisorRequest> findByStudentId(Long studentId);
}
