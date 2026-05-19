package com.eternia.iwmsBackend.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
@Profile("!test")
public class SupervisorOtpPolicyInitializer {

    @Bean
    ApplicationRunner updateSupervisorOtpPolicyFields(JdbcTemplate jdbcTemplate) {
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
                    ADD COLUMN IF NOT EXISTS failed_otp_attempts INTEGER DEFAULT 0
                    """);

            jdbcTemplate.execute("""
                    ALTER TABLE supervisor_requests
                    ADD COLUMN IF NOT EXISTS otp_locked_until TIMESTAMP
                    """);

            jdbcTemplate.execute("""
                    UPDATE supervisor_requests
                    SET failed_otp_attempts = 0
                    WHERE failed_otp_attempts IS NULL
                    """);

            System.out.println("✅ supervisor_requests OTP policy columns verified");
        };
    }
}
