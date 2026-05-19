package com.eternia.iwmsBackend.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
@Profile("!test")
public class CompanyRegistrationFieldInitializer {

    @Bean
    ApplicationRunner updateCompanyRegistrationFields(JdbcTemplate jdbcTemplate) {
        return args -> {
            Boolean tableExists = jdbcTemplate.queryForObject(
                    """
                    SELECT EXISTS (
                        SELECT 1
                        FROM information_schema.tables
                        WHERE table_name = 'company_registrations'
                    )
                    """,
                    Boolean.class
            );

            if (!Boolean.TRUE.equals(tableExists)) {
                return;
            }

            jdbcTemplate.execute("""
                    ALTER TABLE company_registrations
                    ADD COLUMN IF NOT EXISTS company_sector VARCHAR(255)
                    """);

            jdbcTemplate.execute("""
                    ALTER TABLE company_registrations
                    ADD COLUMN IF NOT EXISTS internship_availability VARCHAR(255)
                    """);

            System.out.println("✅ company_registrations optional field columns verified");
        };
    }
}
