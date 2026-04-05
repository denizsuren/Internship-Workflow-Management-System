package com.eternia.iwmsBackend.config;

import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;

    public DataSeeder(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            userRepository.save(new User(
                    null,
                    "Admin User",
                    "admin@iwms.local",
                    "1234",
                    Role.ADMIN,
                    true
            ));

            userRepository.save(new User(
                    null,
                    "Student User",
                    "student@iwms.local",
                    "1234",
                    Role.STUDENT,
                    true
            ));

            userRepository.save(new User(
                    null,
                    "Coordinator User",
                    "coordinator@iwms.local",
                    "1234",
                    Role.COORDINATOR,
                    true
            ));
        }
    }
}