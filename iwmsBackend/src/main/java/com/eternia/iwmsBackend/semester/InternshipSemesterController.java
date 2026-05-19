package com.eternia.iwmsBackend.semester;

import com.eternia.iwmsBackend.semester.dto.StudentIdReviewRequest;
import com.eternia.iwmsBackend.semester.dto.StudentIdReviewResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/semesters")
@CrossOrigin(origins = "http://localhost:5173")
public class InternshipSemesterController {

    private final InternshipSemesterService semesterService;

    public InternshipSemesterController(InternshipSemesterService semesterService) {
        this.semesterService = semesterService;
    }

    @PostMapping
    public InternshipSemester createSemester(@RequestBody InternshipSemester semester) {
        return semesterService.createSemester(semester);
    }

    @PostMapping("/student-id-review")
    public StudentIdReviewResponse reviewStudentIds(@RequestBody StudentIdReviewRequest request) {
        return semesterService.reviewStudentIds(request.getStudentIds());
    }

    @GetMapping
    public List<InternshipSemester> getAllSemesters() {
        return semesterService.getAllSemesters();
    }

    @GetMapping("/{id}")
    public InternshipSemester getSemesterById(@PathVariable Long id) {
        return semesterService.getSemesterById(id);
    }

    @PutMapping("/{id}")
    public InternshipSemester updateSemester(@PathVariable Long id, @RequestBody InternshipSemester semester) {
        return semesterService.updateSemester(id, semester);
    }

    @PostMapping("/{id}/deactivate")
    public InternshipSemester deactivateSemester(@PathVariable Long id) {
        return semesterService.deactivateSemester(id);
    }

    @DeleteMapping("/{id}")
    public void deleteSemester(@PathVariable Long id) {
        semesterService.deleteSemester(id);
    }
}