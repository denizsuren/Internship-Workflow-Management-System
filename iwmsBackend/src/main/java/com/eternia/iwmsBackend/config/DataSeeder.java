package com.eternia.iwmsBackend.config;

import com.eternia.iwmsBackend.content.ContentType;
import com.eternia.iwmsBackend.content.FaqAnnouncement;
import com.eternia.iwmsBackend.content.FaqAnnouncementRepository;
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
        private final FaqAnnouncementRepository faqAnnouncementRepository;

        public DataSeeder(UserRepository userRepository,
                        PasswordEncoder passwordEncoder,
                        FaqAnnouncementRepository faqAnnouncementRepository) {
                this.userRepository = userRepository;
                this.passwordEncoder = passwordEncoder;
                this.faqAnnouncementRepository = faqAnnouncementRepository;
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
                                        true));

                        userRepository.save(new User(
                                        null,
                                        "Student User",
                                        "student@iwms.local",
                                        passwordEncoder.encode("1234"),
                                        Role.STUDENT,
                                        true));

                        userRepository.save(new User(
                                        null,
                                        "Coordinator User",
                                        "coordinator@iwms.local",
                                        passwordEncoder.encode("1234"),
                                        Role.COORDINATOR,
                                        true));
                }

                boolean hasAnnouncement = faqAnnouncementRepository
                                .findByPublishedTrueAndContentTypeOrderByUpdatedAtDesc(ContentType.ANNOUNCEMENT)
                                .stream()
                                .anyMatch(item -> "Summer 2026 Deadline".equals(item.getTitle()));

                boolean hasFaq = faqAnnouncementRepository
                                .findByPublishedTrueAndContentTypeOrderByUpdatedAtDesc(ContentType.FAQ)
                                .stream()
                                .anyMatch(item -> "What is the minimum duration?".equals(item.getTitle()));

                if (!hasAnnouncement) {
                        faqAnnouncementRepository.save(new FaqAnnouncement(
                                        null,
                                        ContentType.ANNOUNCEMENT,
                                        "Summer 2026 Deadline",
                                        "All internship reports must be uploaded by August 30th.",
                                        true,
                                        "admin@iwms.local",
                                        null,
                                        null));
                }

                if (!hasFaq) {
                        faqAnnouncementRepository.save(new FaqAnnouncement(
                                        null,
                                        ContentType.FAQ,
                                        "What is the minimum duration?",
                                        "The minimum internship duration is 20 working days.",
                                        true,
                                        "admin@iwms.local",
                                        null,
                                        null));
                }

        }
}