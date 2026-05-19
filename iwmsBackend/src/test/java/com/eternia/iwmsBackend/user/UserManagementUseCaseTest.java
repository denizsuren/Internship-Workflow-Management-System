package com.eternia.iwmsBackend.user;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserManagementUseCaseTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private UserManagementService userManagementService;

    private User adminUser;
    private User studentUser;

    @BeforeEach
    void setUp() {
        userManagementService = new UserManagementService(userRepository, passwordEncoder);

        adminUser = new User(
                1L,
                "Admin User",
                "admin@iwms.local",
                "encoded-admin-password",
                Role.ADMIN,
                true
        );

        studentUser = new User(
                2L,
                "Student User",
                "student@iwms.local",
                "encoded-student-password",
                Role.STUDENT,
                true
        );
    }

    @Test
    void getAllUsersReturnsUserManagementResponses() {
        when(userRepository.findAll()).thenReturn(List.of(adminUser, studentUser));

        List<UserManagementResponse> responses = userManagementService.getAllUsers();

        assertEquals(2, responses.size());

        assertEquals(1L, responses.get(0).getId());
        assertEquals("Admin User", responses.get(0).getFullName());
        assertEquals("admin@iwms.local", responses.get(0).getEmail());
        assertEquals("ADMIN", responses.get(0).getRole());
        assertTrue(responses.get(0).getActive());

        assertEquals(2L, responses.get(1).getId());
        assertEquals("Student User", responses.get(1).getFullName());
        assertEquals("student@iwms.local", responses.get(1).getEmail());
        assertEquals("STUDENT", responses.get(1).getRole());
        assertTrue(responses.get(1).getActive());

        verify(userRepository).findAll();
    }

    @Test
    void createUserStoresNormalizedEmailEncodedPasswordRoleAndActiveStatus() {
        UserManagementRequest request = new UserManagementRequest(
                "  Ali Tan  ",
                "  ALI.TAN@IWMS.LOCAL  ",
                "  1234  ",
                " coordinator ",
                true
        );

        when(userRepository.existsByEmail("ali.tan@iwms.local")).thenReturn(false);
        when(passwordEncoder.encode("1234")).thenReturn("encoded-1234");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(10L);
            return user;
        });

        UserManagementResponse response = userManagementService.createUser(request);

        assertEquals(10L, response.getId());
        assertEquals("Ali Tan", response.getFullName());
        assertEquals("ali.tan@iwms.local", response.getEmail());
        assertEquals("COORDINATOR", response.getRole());
        assertTrue(response.getActive());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());

        User savedUser = userCaptor.getValue();
        assertEquals("Ali Tan", savedUser.getFullName());
        assertEquals("ali.tan@iwms.local", savedUser.getEmail());
        assertEquals("encoded-1234", savedUser.getPassword());
        assertEquals(Role.COORDINATOR, savedUser.getRole());
        assertTrue(savedUser.isActive());

        verify(userRepository).existsByEmail("ali.tan@iwms.local");
        verify(passwordEncoder).encode("1234");
    }

    @Test
    void createUserRejectsDuplicateEmailBeforeEncodingPassword() {
        UserManagementRequest request = new UserManagementRequest(
                "Ali Tan",
                "ali.tan@iwms.local",
                "1234",
                "COORDINATOR",
                true
        );

        when(userRepository.existsByEmail("ali.tan@iwms.local")).thenReturn(true);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> userManagementService.createUser(request)
        );

        assertEquals("A user with this email already exists", exception.getMessage());

        verify(userRepository).existsByEmail("ali.tan@iwms.local");
        verifyNoInteractions(passwordEncoder);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void createUserRejectsMissingRequiredFields() {
        assertBadCreateRequest(
                new UserManagementRequest("", "new@iwms.local", "1234", "STUDENT", true),
                "Full name is required"
        );

        assertBadCreateRequest(
                new UserManagementRequest("New User", "", "1234", "STUDENT", true),
                "Email is required"
        );

        assertBadCreateRequest(
                new UserManagementRequest("New User", "new@iwms.local", "", "STUDENT", true),
                "Password is required"
        );

        assertBadCreateRequest(
                new UserManagementRequest("New User", "new@iwms.local", "1234", "", true),
                "Role is required"
        );

        assertBadCreateRequest(
                new UserManagementRequest("New User", "new@iwms.local", "1234", "STUDENT", null),
                "Active status is required"
        );

        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void createUserRejectsInvalidRole() {
        UserManagementRequest request = new UserManagementRequest(
                "New User",
                "new@iwms.local",
                "1234",
                "MANAGER",
                true
        );

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> userManagementService.createUser(request)
        );

        assertEquals("Role must be ADMIN, STUDENT, COORDINATOR, ADVISOR, or SUPERVISOR", exception.getMessage());

        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void updateUserChangesBasicFieldsAndKeepsPasswordWhenPasswordIsBlank() {
        UserManagementRequest request = new UserManagementRequest(
                " Updated Student ",
                " UPDATED.STUDENT@IWMS.LOCAL ",
                "   ",
                " advisor ",
                false
        );

        when(userRepository.findById(2L)).thenReturn(Optional.of(studentUser));
        when(userRepository.findByEmail("updated.student@iwms.local")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserManagementResponse response = userManagementService.updateUser(2L, request);

        assertEquals(2L, response.getId());
        assertEquals("Updated Student", response.getFullName());
        assertEquals("updated.student@iwms.local", response.getEmail());
        assertEquals("ADVISOR", response.getRole());
        assertFalse(response.getActive());

        assertEquals("encoded-student-password", studentUser.getPassword());
        assertEquals(Role.ADVISOR, studentUser.getRole());
        assertFalse(studentUser.isActive());

        verify(userRepository).findById(2L);
        verify(userRepository).findByEmail("updated.student@iwms.local");
        verify(userRepository).save(studentUser);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void updateUserEncodesPasswordWhenNewPasswordIsProvided() {
        UserManagementRequest request = new UserManagementRequest(
                "Student User",
                "student@iwms.local",
                " new-pass ",
                "STUDENT",
                true
        );

        when(userRepository.findById(2L)).thenReturn(Optional.of(studentUser));
        when(userRepository.findByEmail("student@iwms.local")).thenReturn(Optional.of(studentUser));
        when(passwordEncoder.encode("new-pass")).thenReturn("encoded-new-pass");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserManagementResponse response = userManagementService.updateUser(2L, request);

        assertEquals(2L, response.getId());
        assertEquals("Student User", response.getFullName());
        assertEquals("student@iwms.local", response.getEmail());
        assertEquals("STUDENT", response.getRole());
        assertTrue(response.getActive());
        assertEquals("encoded-new-pass", studentUser.getPassword());

        verify(passwordEncoder).encode("new-pass");
        verify(userRepository).save(studentUser);
    }

    @Test
    void updateUserRejectsDuplicateEmailOwnedByAnotherUser() {
        User otherUser = new User(
                99L,
                "Other User",
                "other@iwms.local",
                "encoded-other-password",
                Role.STUDENT,
                true
        );

        UserManagementRequest request = new UserManagementRequest(
                "Student User",
                "other@iwms.local",
                "",
                "STUDENT",
                true
        );

        when(userRepository.findById(2L)).thenReturn(Optional.of(studentUser));
        when(userRepository.findByEmail("other@iwms.local")).thenReturn(Optional.of(otherUser));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> userManagementService.updateUser(2L, request)
        );

        assertEquals("A user with this email already exists", exception.getMessage());

        verify(userRepository).findById(2L);
        verify(userRepository).findByEmail("other@iwms.local");
        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void updateUserRejectsMissingRequiredFields() {
        assertBadUpdateRequest(
                new UserManagementRequest("", "student@iwms.local", "", "STUDENT", true),
                "Full name is required"
        );

        assertBadUpdateRequest(
                new UserManagementRequest("Student User", "", "", "STUDENT", true),
                "Email is required"
        );

        assertBadUpdateRequest(
                new UserManagementRequest("Student User", "student@iwms.local", "", "", true),
                "Role is required"
        );

        assertBadUpdateRequest(
                new UserManagementRequest("Student User", "student@iwms.local", "", "STUDENT", null),
                "Active status is required"
        );

        verify(userRepository, never()).save(any(User.class));
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void updateUserRejectsUnknownUserId() {
        UserManagementRequest request = new UserManagementRequest(
                "Student User",
                "student@iwms.local",
                "",
                "STUDENT",
                true
        );

        when(userRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> userManagementService.updateUser(404L, request)
        );

        assertEquals("User not found", exception.getMessage());

        verify(userRepository).findById(404L);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void toggleActiveFlipsUserActiveStatus() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(studentUser));
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserManagementResponse response = userManagementService.toggleActive(2L);

        assertEquals(2L, response.getId());
        assertFalse(response.getActive());
        assertFalse(studentUser.isActive());

        verify(userRepository).findById(2L);
        verify(userRepository).save(studentUser);
    }

    @Test
    void toggleActiveRejectsUnknownUserId() {
        when(userRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> userManagementService.toggleActive(404L)
        );

        assertEquals("User not found", exception.getMessage());

        verify(userRepository).findById(404L);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void deleteUserDeletesExistingUser() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(studentUser));

        userManagementService.deleteUser(2L);

        verify(userRepository).findById(2L);
        verify(userRepository).delete(studentUser);
    }

    @Test
    void deleteUserRejectsUnknownUserId() {
        when(userRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> userManagementService.deleteUser(404L)
        );

        assertEquals("User not found", exception.getMessage());

        verify(userRepository).findById(404L);
        verify(userRepository, never()).delete(any(User.class));
    }

    private void assertBadCreateRequest(UserManagementRequest request, String expectedMessage) {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> userManagementService.createUser(request)
        );

        assertEquals(expectedMessage, exception.getMessage());
    }

    private void assertBadUpdateRequest(UserManagementRequest request, String expectedMessage) {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> userManagementService.updateUser(2L, request)
        );

        assertEquals(expectedMessage, exception.getMessage());
    }
}
