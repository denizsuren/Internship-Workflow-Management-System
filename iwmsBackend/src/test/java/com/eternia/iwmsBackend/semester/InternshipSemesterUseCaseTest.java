package com.eternia.iwmsBackend.semester;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.semester.dto.StudentIdReviewResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InternshipSemesterUseCaseTest {

    private InternshipSemesterRepository semesterRepository;
    private UserRepository userRepository;
    private InternshipSemesterService semesterService;

    @BeforeEach
    void setUp() {
        semesterRepository = mock(InternshipSemesterRepository.class);
        userRepository = mock(UserRepository.class);
        semesterService = new InternshipSemesterService(semesterRepository, userRepository);
    }

    @Test
    void createSemesterWithValidFieldsDefaultsStatusToActiveAndSaves() {
        InternshipSemester semester = validSemester(null, "Summer Internship", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                null);

        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of());
        when(semesterRepository.save(any(InternshipSemester.class))).thenAnswer(invocation -> {
            InternshipSemester saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });

        InternshipSemester response = semesterService.createSemester(semester);

        assertEquals(1L, response.getId());
        assertEquals("Summer Internship", response.getSemesterName());
        assertEquals("2025-2026", response.getAcademicYear());
        assertEquals(SemesterStatus.ACTIVE, response.getStatus());

        ArgumentCaptor<InternshipSemester> captor = ArgumentCaptor.forClass(InternshipSemester.class);
        verify(semesterRepository).save(captor.capture());
        assertEquals(SemesterStatus.ACTIVE, captor.getValue().getStatus());
    }

    @Test
    void createSemesterKeepsExplicitStatusWhenProvided() {
        InternshipSemester semester = validSemester(null, "Winter Internship", "2025-2026",
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 1, 31),
                LocalDate.of(2026, 2, 10),
                SemesterStatus.INACTIVE);

        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of());
        when(semesterRepository.save(any(InternshipSemester.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InternshipSemester response = semesterService.createSemester(semester);

        assertEquals(SemesterStatus.INACTIVE, response.getStatus());
        verify(semesterRepository).save(semester);
    }

    @Test
    void getAllSemestersReturnsRepositoryResults() {
        InternshipSemester active = validSemester(1L, "Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        InternshipSemester inactive = validSemester(2L, "Winter", "2025-2026",
                LocalDate.of(2026, 1, 1),
                LocalDate.of(2026, 1, 31),
                LocalDate.of(2026, 2, 10),
                SemesterStatus.INACTIVE);

        when(semesterRepository.findAll()).thenReturn(List.of(active, inactive));

        List<InternshipSemester> response = semesterService.getAllSemesters();

        assertEquals(2, response.size());
        assertEquals("Summer", response.get(0).getSemesterName());
        assertEquals("Winter", response.get(1).getSemesterName());

        verify(semesterRepository).findAll();
    }

    @Test
    void getSemesterByIdReturnsExistingSemester() {
        InternshipSemester semester = validSemester(1L, "Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findById(1L)).thenReturn(Optional.of(semester));

        InternshipSemester response = semesterService.getSemesterById(1L);

        assertEquals(1L, response.getId());
        assertEquals("Summer", response.getSemesterName());

        verify(semesterRepository).findById(1L);
    }

    @Test
    void getSemesterByIdRejectsUnknownId() {
        when(semesterRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> semesterService.getSemesterById(404L)
        );

        assertEquals("Semester not found", exception.getMessage());
        verify(semesterRepository).findById(404L);
    }

    @Test
    void createSemesterRejectsMissingRequiredFields() {
        assertBadCreate(
                validSemester(null, "", "2025-2026",
                        LocalDate.of(2026, 6, 1),
                        LocalDate.of(2026, 8, 31),
                        LocalDate.of(2026, 9, 15),
                        SemesterStatus.ACTIVE),
                "Semester name is required"
        );

        assertBadCreate(
                validSemester(null, "Summer", "",
                        LocalDate.of(2026, 6, 1),
                        LocalDate.of(2026, 8, 31),
                        LocalDate.of(2026, 9, 15),
                        SemesterStatus.ACTIVE),
                "Academic year is required"
        );

        assertBadCreate(
                validSemester(null, "Summer", "2025-2026",
                        null,
                        LocalDate.of(2026, 8, 31),
                        LocalDate.of(2026, 9, 15),
                        SemesterStatus.ACTIVE),
                "Start date, end date, and submission deadline are required"
        );

        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void createSemesterRejectsEndDateBeforeStartDate() {
        InternshipSemester semester = validSemester(null, "Summer", "2025-2026",
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.createSemester(semester)
        );

        assertEquals("End date cannot be before start date", exception.getMessage());
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void createSemesterRejectsPeriodShorterThanTwentyDays() {
        InternshipSemester semester = validSemester(null, "Short Internship", "2025-2026",
                LocalDate.of(2026, 7, 1),
                LocalDate.of(2026, 7, 10),
                LocalDate.of(2026, 7, 15),
                SemesterStatus.ACTIVE);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.createSemester(semester)
        );

        assertEquals("Internship period must be at least 20 days.", exception.getMessage());
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void createSemesterRejectsSubmissionDeadlineBeforeStartDate() {
        InternshipSemester semester = validSemester(null, "Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 5, 31),
                SemesterStatus.ACTIVE);

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.createSemester(semester)
        );

        assertEquals("Submission deadline cannot be before semester start date", exception.getMessage());
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void createSemesterRejectsOverlapWithExistingActiveSemester() {
        InternshipSemester existingActive = validSemester(1L, "Summer 2026", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        InternshipSemester overlapping = validSemester(null, "Late Summer 2026", "2025-2026",
                LocalDate.of(2026, 8, 1),
                LocalDate.of(2026, 9, 10),
                LocalDate.of(2026, 9, 20),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of(existingActive));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.createSemester(overlapping)
        );

        assertEquals("Semester dates overlap with an existing active semester", exception.getMessage());

        verify(semesterRepository).findByStatus(SemesterStatus.ACTIVE);
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void createSemesterAllowsNonOverlappingSemesterAfterExistingActiveSemester() {
        InternshipSemester existingActive = validSemester(1L, "Summer 2026", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        InternshipSemester winter = validSemester(null, "Winter 2027", "2026-2027",
                LocalDate.of(2027, 1, 1),
                LocalDate.of(2027, 1, 31),
                LocalDate.of(2027, 2, 10),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of(existingActive));
        when(semesterRepository.save(any(InternshipSemester.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InternshipSemester response = semesterService.createSemester(winter);

        assertEquals("Winter 2027", response.getSemesterName());
        verify(semesterRepository).save(winter);
    }

    @Test
    void updateSemesterUpdatesFieldsAndStatus() {
        InternshipSemester existing = validSemester(1L, "Old Summer", "2024-2025",
                LocalDate.of(2025, 6, 1),
                LocalDate.of(2025, 8, 31),
                LocalDate.of(2025, 9, 15),
                SemesterStatus.ACTIVE);

        InternshipSemester update = validSemester(null, "Updated Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.COMPLETED);

        when(semesterRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of(existing));
        when(semesterRepository.save(any(InternshipSemester.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InternshipSemester response = semesterService.updateSemester(1L, update);

        assertEquals(1L, response.getId());
        assertEquals("Updated Summer", response.getSemesterName());
        assertEquals("2025-2026", response.getAcademicYear());
        assertEquals(LocalDate.of(2026, 6, 1), response.getStartDate());
        assertEquals(LocalDate.of(2026, 8, 31), response.getEndDate());
        assertEquals(LocalDate.of(2026, 9, 15), response.getSubmissionDeadline());
        assertEquals(SemesterStatus.COMPLETED, response.getStatus());

        verify(semesterRepository).findById(1L);
        verify(semesterRepository).findByStatus(SemesterStatus.ACTIVE);
        verify(semesterRepository).save(existing);
    }

    @Test
    void updateSemesterKeepsExistingStatusWhenUpdatedStatusIsNull() {
        InternshipSemester existing = validSemester(1L, "Old Summer", "2024-2025",
                LocalDate.of(2025, 6, 1),
                LocalDate.of(2025, 8, 31),
                LocalDate.of(2025, 9, 15),
                SemesterStatus.ACTIVE);

        InternshipSemester update = validSemester(null, "Updated Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                null);

        when(semesterRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of(existing));
        when(semesterRepository.save(any(InternshipSemester.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InternshipSemester response = semesterService.updateSemester(1L, update);

        assertEquals(SemesterStatus.ACTIVE, response.getStatus());
        verify(semesterRepository).save(existing);
    }

    @Test
    void updateSemesterRejectsOverlapWithDifferentActiveSemester() {
        InternshipSemester existing = validSemester(1L, "Winter 2027", "2026-2027",
                LocalDate.of(2027, 1, 1),
                LocalDate.of(2027, 1, 31),
                LocalDate.of(2027, 2, 10),
                SemesterStatus.ACTIVE);

        InternshipSemester otherActive = validSemester(2L, "Summer 2026", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        InternshipSemester update = validSemester(null, "Overlapping Update", "2025-2026",
                LocalDate.of(2026, 8, 1),
                LocalDate.of(2026, 9, 10),
                LocalDate.of(2026, 9, 20),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(semesterRepository.findByStatus(SemesterStatus.ACTIVE)).thenReturn(List.of(existing, otherActive));

        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.updateSemester(1L, update)
        );

        assertEquals("Semester dates overlap with an existing active semester", exception.getMessage());

        verify(semesterRepository).findById(1L);
        verify(semesterRepository).findByStatus(SemesterStatus.ACTIVE);
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void updateSemesterRejectsUnknownId() {
        InternshipSemester update = validSemester(null, "Updated Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> semesterService.updateSemester(404L, update)
        );

        assertEquals("Semester not found", exception.getMessage());

        verify(semesterRepository).findById(404L);
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void deactivateSemesterSetsStatusInactive() {
        InternshipSemester existing = validSemester(1L, "Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(semesterRepository.save(any(InternshipSemester.class))).thenAnswer(invocation -> invocation.getArgument(0));

        InternshipSemester response = semesterService.deactivateSemester(1L);

        assertEquals(SemesterStatus.INACTIVE, response.getStatus());
        assertEquals(SemesterStatus.INACTIVE, existing.getStatus());

        verify(semesterRepository).findById(1L);
        verify(semesterRepository).save(existing);
    }

    @Test
    void deactivateSemesterRejectsUnknownId() {
        when(semesterRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> semesterService.deactivateSemester(404L)
        );

        assertEquals("Semester not found", exception.getMessage());

        verify(semesterRepository).findById(404L);
        verify(semesterRepository, never()).save(any(InternshipSemester.class));
    }

    @Test
    void deleteSemesterDeletesExistingSemester() {
        InternshipSemester existing = validSemester(1L, "Summer", "2025-2026",
                LocalDate.of(2026, 6, 1),
                LocalDate.of(2026, 8, 31),
                LocalDate.of(2026, 9, 15),
                SemesterStatus.ACTIVE);

        when(semesterRepository.findById(1L)).thenReturn(Optional.of(existing));

        semesterService.deleteSemester(1L);

        verify(semesterRepository).findById(1L);
        verify(semesterRepository).delete(existing);
    }

    @Test
    void deleteSemesterRejectsUnknownId() {
        when(semesterRepository.findById(404L)).thenReturn(Optional.empty());

        ResourceNotFoundException exception = assertThrows(
                ResourceNotFoundException.class,
                () -> semesterService.deleteSemester(404L)
        );

        assertEquals("Semester not found", exception.getMessage());

        verify(semesterRepository).findById(404L);
        verify(semesterRepository, never()).delete(any(InternshipSemester.class));
    }


    @Test
    void reviewStudentIdsReturnsValidInvalidAndMalformedEntries() {
        User activeStudent = new User(2L, "Student User", "student@iwms.local", "secret", Role.STUDENT, true);
        User inactiveStudent = new User(5L, "Inactive Student", "inactive@iwms.local", "secret", Role.STUDENT, false);
        User coordinator = new User(7L, "Coordinator User", "coordinator@iwms.local", "secret", Role.COORDINATOR, true);

        when(userRepository.findAllById(any()))
                .thenReturn(List.of(activeStudent, inactiveStudent, coordinator));

        StudentIdReviewResponse response = semesterService.reviewStudentIds("2, 5, abc, 7, 999, -1");

        assertEquals(6, response.getTotalEntries());
        assertEquals(List.of(2L), response.getValidStudentIds());
        assertEquals(List.of(5L, 7L, 999L), response.getInvalidStudentIds());
        assertEquals(List.of("abc", "-1"), response.getMalformedEntries());

        verify(userRepository).findAllById(any());
    }

    @Test
    void reviewStudentIdsRejectsBlankInput() {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.reviewStudentIds("   ")
        );

        assertEquals("Student ID list is required", exception.getMessage());
        verify(userRepository, never()).findAllById(any());
    }

    private void assertBadCreate(InternshipSemester semester, String expectedMessage) {
        BadRequestException exception = assertThrows(
                BadRequestException.class,
                () -> semesterService.createSemester(semester)
        );

        assertEquals(expectedMessage, exception.getMessage());
    }

    private InternshipSemester validSemester(
            Long id,
            String semesterName,
            String academicYear,
            LocalDate startDate,
            LocalDate endDate,
            LocalDate submissionDeadline,
            SemesterStatus status
    ) {
        return new InternshipSemester(
                id,
                semesterName,
                academicYear,
                startDate,
                endDate,
                submissionDeadline,
                status,
                LocalDateTime.of(2026, 5, 19, 10, 0)
        );
    }
}
