package com.eternia.iwmsBackend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
public class SchemaCompatibilityInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public SchemaCompatibilityInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        jdbcTemplate.execute(
                "DO $$ " +
                        "BEGIN " +
                        "    IF EXISTS ( " +
                        "        SELECT 1 " +
                        "        FROM information_schema.tables " +
                        "        WHERE table_schema = 'public' " +
                        "          AND table_name = 'internship_reports' " +
                        "    ) THEN " +
                        "        ALTER TABLE internship_reports " +
                        "        DROP CONSTRAINT IF EXISTS internship_reports_status_check; " +
                        "        ALTER TABLE internship_reports " +
                        "        ADD CONSTRAINT internship_reports_status_check " +
                        "        CHECK (status IN ('DRAFT', 'PENDING', 'CERTIFIED', 'APPROVED', 'REJECTED')); " +
                        "    END IF; " +
                        "END $$;"
        );
    }
}
