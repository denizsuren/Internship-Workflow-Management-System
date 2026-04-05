package com.eternia.iwmsBackend.config;

import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.save(User.builder()
                    .fullName("Admin User")
                    .email("admin@iwms.local")
                    .password("1234")
                    .role(Role.ADMIN)
                    .active(true)
                    .build());

            userRepository.save(User.builder()
                    .fullName("Student User")
                    .email("student@iwms.local")
                    .password("1234")
                    .role(Role.STUDENT)
                    .active(true)
                    .build());

            userRepository.save(User.builder()
                    .fullName("Coordinator User")
                    .email("coordinator@iwms.local")
                    .password("1234")
                    .role(Role.COORDINATOR)
                    .active(true)
                    .build());
        }
    }
}