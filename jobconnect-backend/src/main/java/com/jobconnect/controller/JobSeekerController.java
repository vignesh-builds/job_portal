package com.jobconnect.controller;

import com.jobconnect.dto.request.JobSeekerProfileRequest;
import com.jobconnect.dto.response.ApiResponse;
import com.jobconnect.dto.response.DashboardStatsResponse;
import com.jobconnect.dto.response.JobSeekerProfileResponse;
import com.jobconnect.dto.response.ResumeResponse;
import com.jobconnect.service.JobSeekerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/job-seeker")
@RequiredArgsConstructor
@Tag(name = "Job Seeker", description = "Job Seeker dashboard, profile management & PDF resume management")
public class JobSeekerController {

    private final JobSeekerService jobSeekerService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get Job Seeker dashboard metrics, chart data and job recommendations")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success("Dashboard loaded", jobSeekerService.getDashboardStats()));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current Job Seeker profile")
    public ResponseEntity<ApiResponse<JobSeekerProfileResponse>> getProfile() {
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", jobSeekerService.getMyProfile()));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update current Job Seeker profile")
    public ResponseEntity<ApiResponse<JobSeekerProfileResponse>> updateProfile(
        @Valid @RequestBody JobSeekerProfileRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", jobSeekerService.updateMyProfile(request)));
    }

    @PostMapping(value = "/profile/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload or update profile photo")
    public ResponseEntity<ApiResponse<JobSeekerProfileResponse>> uploadProfilePhoto(
        @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(ApiResponse.success("Profile photo uploaded", jobSeekerService.uploadProfilePhoto(file)));
    }

    @PostMapping(value = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload or replace PDF resume (max 5MB)")
    public ResponseEntity<ApiResponse<ResumeResponse>> uploadResume(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.success("Resume uploaded successfully", jobSeekerService.uploadOrReplaceResume(file)));
    }

    @GetMapping("/resume")
    @Operation(summary = "Get uploaded resume metadata")
    public ResponseEntity<ApiResponse<ResumeResponse>> getResume() {
        return ResponseEntity.ok(ApiResponse.success("Resume fetched", jobSeekerService.getMyResumeMetadata()));
    }

    @GetMapping("/resume/download")
    @Operation(summary = "Download uploaded PDF resume")
    public ResponseEntity<Resource> downloadResume() {
        JobSeekerService.ResumeDownloadData downloadData = jobSeekerService.downloadMyResume();
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + downloadData.fileName() + "\"")
            .body(downloadData.resource());
    }

    @DeleteMapping("/resume")
    @Operation(summary = "Delete uploaded PDF resume")
    public ResponseEntity<ApiResponse<Void>> deleteResume() {
        jobSeekerService.deleteMyResume();
        return ResponseEntity.ok(ApiResponse.success("Resume deleted successfully"));
    }
}
