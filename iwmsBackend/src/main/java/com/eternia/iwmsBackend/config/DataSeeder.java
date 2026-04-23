package com.eternia.iwmsBackend.config;

import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@Profile("!prod")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.save(new User(
                    null,
                    "Admin User",
                    "admin@iwms.local",
                    passwordEncoder.encode("1234"),
                    Role.ADMIN,
                    true
            ));

            userRepository.save(new User(
                    null,
                    "Student User",
                    "student@iwms.local",
                    passwordEncoder.encode("1234"),
                    Role.STUDENT,
                    true
            ));

            userRepository.save(new User(
                    null,
                    "Coordinator User",
                    "coordinator@iwms.local",
                    passwordEncoder.encode("1234"),
                    Role.COORDINATOR,
                    true
            ));
        }
    }
}
