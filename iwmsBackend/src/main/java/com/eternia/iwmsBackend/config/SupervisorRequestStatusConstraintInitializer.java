package com.eternia.iwmsBackend.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
@Profile("!test")
public class SupervisorRequestStatusConstraintInitializer {

    @Bean
    ApplicationRunner updateSupervisorRequestStatusConstraint(JdbcTemplate jdbcTemplate) {
        return args -> {
            Boolean tableExists = jdbcTemplate.queryForObject(
                    """
                    SELECT EXISTS (
                        SELECT 1
                        FROM information_schema.tables
                        WHERE table_name = 'supervisor_requests'
                    )
                    """,
                    Boolean.class
            );

            if (!Boolean.TRUE.equals(tableExists)) {
                return;
            }

            jdbcTemplate.execute("""
                    ALTER TABLE supervisor_requests
                    DROP CONSTRAINT IF EXISTS supervisor_requests_status_check
                    """);

            jdbcTemplate.execute("""
                    ALTER TABLE supervisor_requests
                    ADD CONSTRAINT supervisor_requests_status_check
                    CHECK (status IN (
                        'PENDING',
                        'APPROVED',
                        'REJECTED',
                        'VERIFIED',
                        'EXPIRED',
                        'COMPLETED'
                    ))
                    """);

            System.out.println("✅ supervisor_requests_status_check updated with COMPLETED status");
        };
    }
}
