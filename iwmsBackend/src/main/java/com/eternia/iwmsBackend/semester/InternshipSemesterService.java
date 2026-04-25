package com.eternia.iwmsBackend.semester;

import com.eternia.iwmsBackend.common.exception.BadRequestException;
import com.eternia.iwmsBackend.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class InternshipSemesterService {

    private final InternshipSemesterRepository semesterRepository;

    public InternshipSemesterService(InternshipSemesterRepository semesterRepository) {
        this.semesterRepository = semesterRepository;
    }

    public InternshipSemester createSemester(InternshipSemester semester) {
        validateSemesterFields(semester);
        validateNoOverlap(semester, null);

        if (semester.getStatus() == null) {
            semester.setStatus(SemesterStatus.ACTIVE);
        }

        return semesterRepository.save(semester);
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
