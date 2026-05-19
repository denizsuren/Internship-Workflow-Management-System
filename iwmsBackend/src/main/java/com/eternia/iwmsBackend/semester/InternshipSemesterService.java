package com.eternia.iwmsBackend.semester;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import com.eternia.iwmsBackend.semester.dto.StudentIdReviewResponse;
import com.eternia.iwmsBackend.user.Role;
import com.eternia.iwmsBackend.user.User;
import com.eternia.iwmsBackend.user.UserRepository;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class InternshipSemesterService {

    private final InternshipSemesterRepository semesterRepository;
    private final UserRepository userRepository;

    public InternshipSemesterService(InternshipSemesterRepository semesterRepository,
                                     UserRepository userRepository) {
        this.semesterRepository = semesterRepository;
        this.userRepository = userRepository;
    }

    public InternshipSemester createSemester(InternshipSemester semester) {
        validateSemesterFields(semester);
        validateNoOverlap(semester, null);

        if (semester.getStatus() == null) {
            semester.setStatus(SemesterStatus.ACTIVE);
        }

        return semesterRepository.save(semester);
    }


    public StudentIdReviewResponse reviewStudentIds(String rawStudentIds) {
        if (rawStudentIds == null || rawStudentIds.isBlank()) {
            throw new BadRequestException("Student ID list is required");
        }

        String[] tokens = rawStudentIds.split("[,;\\s]+");

        Set<Long> parsedIds = new LinkedHashSet<>();
        List<String> malformedEntries = new ArrayList<>();
        int totalEntries = 0;

        for (String token : tokens) {
            String trimmed = token.trim();

            if (trimmed.isEmpty()) {
                continue;
            }

            totalEntries++;

            try {
                long parsedId = Long.parseLong(trimmed);

                if (parsedId <= 0) {
                    malformedEntries.add(trimmed);
                } else {
                    parsedIds.add(parsedId);
                }
            } catch (NumberFormatException ex) {
                malformedEntries.add(trimmed);
            }
        }

        if (totalEntries == 0) {
            throw new BadRequestException("Student ID list is required");
        }

        Map<Long, User> usersById = userRepository.findAllById(parsedIds)
                .stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));

        List<Long> validStudentIds = new ArrayList<>();
        List<Long> invalidStudentIds = new ArrayList<>();

        for (Long parsedId : parsedIds) {
            User user = usersById.get(parsedId);

            if (user != null && user.getRole() == Role.STUDENT && user.isActive()) {
                validStudentIds.add(parsedId);
            } else {
                invalidStudentIds.add(parsedId);
            }
        }

        return new StudentIdReviewResponse(
                totalEntries,
                validStudentIds,
                invalidStudentIds,
                malformedEntries
        );
    }

    public List<InternshipSemester> getAllSemesters() {
        return semesterRepository.findAll();
    }

    public InternshipSemester getSemesterById(Long id) {
        return semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Semester not found"));
    }

    public InternshipSemester updateSemester(Long id, InternshipSemester updatedSemester) {
        InternshipSemester existing = getSemesterById(id);

        validateSemesterFields(updatedSemester);
        validateNoOverlap(updatedSemester, id);

        existing.setSemesterName(updatedSemester.getSemesterName());
        existing.setAcademicYear(updatedSemester.getAcademicYear());
        existing.setStartDate(updatedSemester.getStartDate());
        existing.setEndDate(updatedSemester.getEndDate());
        existing.setSubmissionDeadline(updatedSemester.getSubmissionDeadline());

        if (updatedSemester.getStatus() != null) {
            existing.setStatus(updatedSemester.getStatus());
        }

        return semesterRepository.save(existing);
    }

    public InternshipSemester deactivateSemester(Long id) {
        InternshipSemester semester = getSemesterById(id);
        semester.setStatus(SemesterStatus.INACTIVE);
        return semesterRepository.save(semester);
    }

    public void deleteSemester(Long id) {
        InternshipSemester semester = getSemesterById(id);
        semesterRepository.delete(semester);
    }

    private void validateSemesterFields(InternshipSemester semester) {
        if (semester.getSemesterName() == null || semester.getSemesterName().isBlank()) {
            throw new BadRequestException("Semester name is required");
        }

        if (semester.getAcademicYear() == null || semester.getAcademicYear().isBlank()) {
            throw new BadRequestException("Academic year is required");
        }

        if (semester.getStartDate() == null || semester.getEndDate() == null || semester.getSubmissionDeadline() == null) {
            throw new BadRequestException("Start date, end date, and submission deadline are required");
        }

        if (semester.getEndDate().isBefore(semester.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        long totalDays = ChronoUnit.DAYS.between(semester.getStartDate(), semester.getEndDate()) + 1;
        if (totalDays < 20) {
            throw new BadRequestException("Internship period must be at least 20 days.");
        }

        if (semester.getSubmissionDeadline().isBefore(semester.getStartDate())) {
            throw new BadRequestException("Submission deadline cannot be before semester start date");
        }
    }

    private void validateNoOverlap(InternshipSemester newSemester, Long currentId) {
        List<InternshipSemester> activeSemesters = semesterRepository.findByStatus(SemesterStatus.ACTIVE);

        for (InternshipSemester existing : activeSemesters) {
            if (currentId != null && existing.getId().equals(currentId)) {
                continue;
            }

            boolean overlaps =
                    !newSemester.getEndDate().isBefore(existing.getStartDate()) &&
                    !newSemester.getStartDate().isAfter(existing.getEndDate());

            if (overlaps) {
                throw new BadRequestException("Semester dates overlap with an existing active semester");
            }
        }
    }
}
