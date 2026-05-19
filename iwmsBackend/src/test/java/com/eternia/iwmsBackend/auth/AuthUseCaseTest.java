package com.eternia.iwmsBackend.auth;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.security.jwt.JwtService;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthUseCaseTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private Authentication authentication;

    private AuthService authService;
    private CustomUserDetailsService customUserDetailsService;
    private AuthenticatedUserService authenticatedUserService;

    private User activeStudent;
    private User inactiveStudent;

    @BeforeEach
    void setUp() {
        authService = new AuthService(userRepository, passwordEncoder, jwtService);
        customUserDetailsService = new CustomUserDetailsService(userRepository);
        authenticatedUserService = new AuthenticatedUserService(userRepository);

        activeStudent = new User(
                2L,
                "Student User",
                "student@iwms.local",
                "encoded-password",
                Role.STUDENT,
                true
        );

        inactiveStudent = new User(
                3L,
                "Inactive User",
                "inactive@iwms.local",
                "encoded-password",
                Role.STUDENT,
                false
        );
    }

    @Test
    void loginWithValidCredentialsReturnsBearerTokenAndUserInfo() {
        LoginRequest request = new LoginRequest("student@iwms.local", "1234");

        when(userRepository.findByEmail("student@iwms.local")).thenReturn(Optional.of(activeStudent));
        when(passwordEncoder.matches("1234", "encoded-password")).thenReturn(true);
        when(jwtService.generateToken(activeStudent)).thenReturn("jwt-token");

        LoginTokenResponse response = authService.login(request);

        assertEquals("jwt-token", response.getAccessToken());
        assertEquals("Bearer", response.getTokenType());
        assertEquals(2L, response.getUserId());
        assertEquals("Student User", response.getFullName());
        assertEquals("STUDENT", response.getRole());

        verify(userRepository).findByEmail("student@iwms.local");
        verify(passwordEncoder).matches("1234", "encoded-password");
        verify(jwtService).generateToken(activeStudent);
    }

    @Test
    void loginWithUnknownEmailIsRejectedWithGenericCredentialMessage() {
        LoginRequest request = new LoginRequest("missing@iwms.local", "1234");

        when(userRepository.findByEmail("missing@iwms.local")).thenReturn(Optional.empty());

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> authService.login(request)
        );

        assertEquals("Invalid email or password", exception.getMessage());
        verify(userRepository).findByEmail("missing@iwms.local");
        verifyNoInteractions(passwordEncoder, jwtService);
    }

    @Test
    void loginWithWrongPasswordIsRejectedWithGenericCredentialMessage() {
        LoginRequest request = new LoginRequest("student@iwms.local", "wrong-password");

        when(userRepository.findByEmail("student@iwms.local")).thenReturn(Optional.of(activeStudent));
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> authService.login(request)
        );

        assertEquals("Invalid email or password", exception.getMessage());
        verify(userRepository).findByEmail("student@iwms.local");
        verify(passwordEncoder).matches("wrong-password", "encoded-password");
        verifyNoInteractions(jwtService);
    }

    @Test
    void loginWithInactiveUserIsRejectedBeforePasswordCheck() {
        LoginRequest request = new LoginRequest("inactive@iwms.local", "1234");

        when(userRepository.findByEmail("inactive@iwms.local")).thenReturn(Optional.of(inactiveStudent));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> authService.login(request)
        );

        assertEquals("User account is inactive", exception.getMessage());
        verify(userRepository).findByEmail("inactive@iwms.local");
        verifyNoInteractions(passwordEncoder, jwtService);
    }

    @Test
    void customUserDetailsServiceLoadsActiveUserWithRole() {
        when(userRepository.findByEmail("student@iwms.local")).thenReturn(Optional.of(activeStudent));

        UserDetails userDetails = customUserDetailsService.loadUserByUsername("student@iwms.local");

        assertEquals("student@iwms.local", userDetails.getUsername());
        assertEquals("encoded-password", userDetails.getPassword());
        assertTrue(userDetails.isEnabled());
        assertTrue(
                userDetails.getAuthorities().stream()
                        .anyMatch(authority -> authority.getAuthority().equals("ROLE_STUDENT"))
        );

        verify(userRepository).findByEmail("student@iwms.local");
    }

    @Test
    void customUserDetailsServiceMarksInactiveUserAsDisabled() {
        when(userRepository.findByEmail("inactive@iwms.local")).thenReturn(Optional.of(inactiveStudent));

        UserDetails userDetails = customUserDetailsService.loadUserByUsername("inactive@iwms.local");

        assertEquals("inactive@iwms.local", userDetails.getUsername());
        assertFalse(userDetails.isEnabled());
        assertTrue(
                userDetails.getAuthorities().stream()
                        .anyMatch(authority -> authority.getAuthority().equals("ROLE_STUDENT"))
        );

        verify(userRepository).findByEmail("inactive@iwms.local");
    }

    @Test
    void customUserDetailsServiceThrowsWhenUserDoesNotExist() {
        when(userRepository.findByEmail("missing@iwms.local")).thenReturn(Optional.empty());

        UsernameNotFoundException exception = assertThrows(
                UsernameNotFoundException.class,
                () -> customUserDetailsService.loadUserByUsername("missing@iwms.local")
        );

        assertEquals("User not found", exception.getMessage());
        verify(userRepository).findByEmail("missing@iwms.local");
    }

    @Test
    void authenticatedUserServiceReturnsCurrentUserFromAuthenticationEmail() {
        when(authentication.getName()).thenReturn("student@iwms.local");
        when(userRepository.findByEmail("student@iwms.local")).thenReturn(Optional.of(activeStudent));

        User currentUser = authenticatedUserService.getCurrentUser(authentication);

        assertEquals(2L, currentUser.getId());
        assertEquals("Student User", currentUser.getFullName());
        assertEquals("student@iwms.local", currentUser.getEmail());
        assertEquals(Role.STUDENT, currentUser.getRole());

        verify(authentication, times(2)).getName();
        verify(userRepository).findByEmail("student@iwms.local");
    }

    @Test
    void authenticatedUserServiceRejectsMissingAuthentication() {
        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> authenticatedUserService.getCurrentUser(null)
        );

        assertEquals("Authenticated user not found", exception.getMessage());
        verifyNoInteractions(userRepository);
    }

    @Test
    void authenticatedUserServiceRejectsUnknownAuthenticatedEmail() {
        when(authentication.getName()).thenReturn("ghost@iwms.local");
        when(userRepository.findByEmail("ghost@iwms.local")).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> authenticatedUserService.getCurrentUser(authentication)
        );

        assertEquals("User not found", exception.getMessage());
        verify(authentication, times(2)).getName();
        verify(userRepository).findByEmail("ghost@iwms.local");
    }
}
