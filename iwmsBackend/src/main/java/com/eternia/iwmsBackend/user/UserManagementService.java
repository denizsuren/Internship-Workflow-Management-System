package com.eternia.iwmsBackend.user;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;

@Service
public class UserManagementService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserManagementService(UserRepository userRepository,
                                 PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserManagementResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public UserManagementResponse createUser(UserManagementRequest request) {
        validateCreateRequest(request);

        if (userRepository.existsByEmail(request.getEmail().trim().toLowerCase(Locale.ROOT))) {
            throw new BadRequestException("A user with this email already exists");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        user.setRole(parseRole(request.getRole()));
        user.setActive(Boolean.TRUE.equals(request.getActive()));

        User saved = userRepository.save(user);
        return toResponse(saved);
    }

    public UserManagementResponse updateUser(Long id, UserManagementRequest request) {
        validateUpdateRequest(request);

        User existing = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);

        userRepository.findByEmail(normalizedEmail)
                .filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new BadRequestException("A user with this email already exists");
                });

        existing.setFullName(request.getFullName().trim());
        existing.setEmail(normalizedEmail);
        existing.setRole(parseRole(request.getRole()));
        existing.setActive(Boolean.TRUE.equals(request.getActive()));

        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(request.getPassword().trim()));
        }

        User saved = userRepository.save(existing);
        return toResponse(saved);
    }

    public UserManagementResponse toggleActive(Long id) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        existing.setActive(!existing.isActive());
        User saved = userRepository.save(existing);
        return toResponse(saved);
    }

    public void deleteUser(Long id) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        userRepository.delete(existing);
    }

    private void validateCreateRequest(UserManagementRequest request) {
        if (request.getFullName() == null || request.getFullName().isBlank()) {
            throw new BadRequestException("Full name is required");
        }

        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new BadRequestException("Email is required");
        }

        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new BadRequestException("Password is required");
        }

        if (request.getRole() == null || request.getRole().isBlank()) {
            throw new BadRequestException("Role is required");
        }

        if (request.getActive() == null) {
            throw new BadRequestException("Active status is required");
        }

        parseRole(request.getRole());
    }

    private void validateUpdateRequest(UserManagementRequest request) {
        if (request.getFullName() == null || request.getFullName().isBlank()) {
            throw new BadRequestException("Full name is required");
        }

        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new BadRequestException("Email is required");
        }

        if (request.getRole() == null || request.getRole().isBlank()) {
            throw new BadRequestException("Role is required");
        }

        if (request.getActive() == null) {
            throw new BadRequestException("Active status is required");
        }

        parseRole(request.getRole());
    }

    private Role parseRole(String rawRole) {
        try {
            return Role.valueOf(rawRole.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new BadRequestException("Role must be ADMIN, STUDENT, COORDINATOR, ADVISOR, or SUPERVISOR");
        }
    }

    private UserManagementResponse toResponse(User user) {
        return new UserManagementResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.isActive()
        );
    }
}
