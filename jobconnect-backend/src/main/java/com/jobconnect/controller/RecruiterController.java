package com.jobconnect.controller;

import com.jobconnect.dto.request.ApplicationStatusRequest;
import com.jobconnect.dto.request.JobRequest;
import com.jobconnect.dto.request.RecruiterProfileRequest;
import com.jobconnect.dto.response.*;
import com.jobconnect.entity.enums.ApplicationStatus;
import com.jobconnect.entity.enums.JobStatus;
import com.jobconnect.service.JobSeekerService;
import com.jobconnect.service.RecruiterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/recruiter")
@RequiredArgsConstructor
@Tag(name = "Recruiter", description = "Company profile, job postings, applicant review & status pipeline")
public class RecruiterController {

    private final RecruiterService recruiterService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get Recruiter dashboard metrics and hiring funnel chart")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success("Recruiter dashboard loaded", recruiterService.getDashboardStats()));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get Recruiter and company profile")
    public ResponseEntity<ApiResponse<RecruiterProfileResponse>> getProfile() {
        return ResponseEntity.ok(ApiResponse.success("Company profile fetched", recruiterService.getMyProfile()));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update Recruiter and company profile")
    public ResponseEntity<ApiResponse<RecruiterProfileResponse>> updateProfile(
        @Valid @RequestBody RecruiterProfileRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Company profile updated", recruiterService.updateMyProfile(request)));
    }

    @PostMapping(value = "/profile/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload or update company logo")
    public ResponseEntity<ApiResponse<RecruiterProfileResponse>> uploadLogo(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.success("Company logo uploaded", recruiterService.uploadCompanyLogo(file)));
    }

    @PostMapping("/jobs")
    @Operation(summary = "Create a new job posting")
    public ResponseEntity<ApiResponse<JobResponse>> createJob(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Job posted successfully and submitted for admin approval", recruiterService.createJob(request)));
    }

    @GetMapping("/jobs")
    @Operation(summary = "Get all jobs posted by the current recruiter")
    public ResponseEntity<ApiResponse<PagedResponse<JobResponse>>> getMyJobs(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success("Recruiter jobs fetched", recruiterService.getMyJobs(page, size)));
    }

    @PutMapping("/jobs/{id}")
    @Operation(summary = "Update an existing owned job posting")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
        @PathVariable Long id,
        @Valid @RequestBody JobRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Job updated successfully", recruiterService.updateJob(id, request)));
    }

    @PatchMapping("/jobs/{id}/status")
    @Operation(summary = "Activate or close an owned job posting")
    public ResponseEntity<ApiResponse<JobResponse>> updateJobStatus(
        @PathVariable Long id,
        @RequestParam JobStatus status
    ) {
        return ResponseEntity.ok(ApiResponse.success("Job status updated", recruiterService.toggleJobStatus(id, status)));
    }

    @DeleteMapping("/jobs/{id}")
    @Operation(summary = "Delete an owned job posting")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable Long id) {
        recruiterService.deleteJob(id);
        return ResponseEntity.ok(ApiResponse.success("Job deleted successfully"));
    }

    @GetMapping("/jobs/{id}/applicants")
    @Operation(summary = "List and filter applicants for a specific owned job")
    public ResponseEntity<ApiResponse<PagedResponse<ApplicationResponse>>> getJobApplicants(
        @PathVariable Long id,
        @RequestParam(required = false) ApplicationStatus status,
        @RequestParam(required = false) String keyword,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            "Applicants fetched",
            recruiterService.getApplicantsForJob(id, status, keyword, page, size)
        ));
    }

    @GetMapping("/applications/{id}")
    @Operation(summary = "View full details of an applicant for an owned job")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplicationDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Applicant details fetched", recruiterService.getApplicationDetails(id)));
    }

    @GetMapping("/applications/{id}/resume")
    @Operation(summary = "Download applicant's PDF resume")
    public ResponseEntity<Resource> downloadApplicantResume(@PathVariable Long id) {
        JobSeekerService.ResumeDownloadData downloadData = recruiterService.downloadApplicantResume(id);
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + downloadData.fileName() + "\"")
            .body(downloadData.resource());
    }

    @PutMapping("/applications/{id}/status")
    @Operation(summary = "Update candidate application status (UNDER_REVIEW, SHORTLISTED, REJECTED, HIRED)")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateApplicationStatus(
        @PathVariable Long id,
        @Valid @RequestBody ApplicationStatusRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            "Application status updated",
            recruiterService.updateApplicationStatus(id, request)
        ));
    }
}
