package com.eternia.iwmsBackend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/health").permitAll()
                        .requestMatchers("/api/auth/login").permitAll()
                        .requestMatchers("/api/auth/me").authenticated()

                        .requestMatchers("/api/supervisor-requests/verify").permitAll()
                        .requestMatchers("/api/supervisor-certification/**").permitAll()
                        .requestMatchers("/api/supervisor-requests/access/**").permitAll()

                        .requestMatchers(HttpMethod.POST, "/api/company-registrations/public").permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/content/published").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/content/published/**").authenticated()
                        .requestMatchers("/api/content/**").hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/reports/**")
                        .hasAnyRole("STUDENT", "COORDINATOR", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/reports/*/assess")
                        .hasAnyRole("COORDINATOR", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/reports/*/assessment")
                        .hasAnyRole("COORDINATOR", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/reports/**").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.PUT, "/api/reports/**").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.DELETE, "/api/reports/**").hasRole("STUDENT")

                        .requestMatchers("/api/semesters/**").hasAnyRole("ADMIN", "COORDINATOR")

                        .requestMatchers("/api/company-registrations/**").hasRole("ADMIN")
                        .requestMatchers("/api/companies/**").hasRole("ADMIN")

                        .requestMatchers(HttpMethod.GET, "/api/supervisor-requests/**")
                        .hasAnyRole("STUDENT", "ADMIN", "COORDINATOR")
                        .requestMatchers(HttpMethod.POST, "/api/supervisor-requests").hasRole("STUDENT")
                        .requestMatchers(HttpMethod.POST, "/api/supervisor-requests/*/approve")
                        .hasAnyRole("ADMIN", "COORDINATOR")
                        .requestMatchers(HttpMethod.POST, "/api/supervisor-requests/*/reject")
                        .hasAnyRole("ADMIN", "COORDINATOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/supervisor-requests/**")
                        .hasAnyRole("STUDENT", "ADMIN", "COORDINATOR")
                        
                        .requestMatchers("/api/users/**").hasRole("ADMIN")
                        
                        .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                );

        return http.build();
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthoritiesClaimName("role");
        authoritiesConverter.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter authenticationConverter = new JwtAuthenticationConverter();
        authenticationConverter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);

        return authenticationConverter;
    }
}