package com.jobconnect.controller;

import com.jobconnect.dto.request.ApplicationRequest;
import com.jobconnect.dto.response.ApiResponse;
import com.jobconnect.dto.response.ApplicationResponse;
import com.jobconnect.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@Tag(name = "Job Applications", description = "Apply for jobs, view application history & withdraw applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Apply for a job using existing profile resume")
    public ResponseEntity<ApiResponse<ApplicationResponse>> applyJson(
        @Valid @RequestBody ApplicationRequest request
    ) {
        ApplicationResponse response = applicationService.applyForJob(request, null);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Application submitted successfully", response));
    }

    @PostMapping(value = "/with-resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Apply for a job while uploading a new PDF resume")
    public ResponseEntity<ApiResponse<ApplicationResponse>> applyWithNewResume(
        @RequestParam("jobId") Long jobId,
        @RequestParam(value = "coverLetter", required = false) String coverLetter,
        @RequestParam("resume") MultipartFile resumeFile
    ) {
        ApplicationRequest request = ApplicationRequest.builder()
            .jobId(jobId)
            .coverLetter(coverLetter)
            .build();
        ApplicationResponse response = applicationService.applyForJob(request, resumeFile);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Application submitted successfully", response));
    }

    @GetMapping("/my")
    @Operation(summary = "View current Job Seeker's application history")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getMyApplications() {
        return ResponseEntity.ok(ApiResponse.success("Applications fetched", applicationService.getMyApplications()));
    }

    @PutMapping("/{id}/withdraw")
    @Operation(summary = "Withdraw a submitted job application")
    public ResponseEntity<ApiResponse<ApplicationResponse>> withdrawApplication(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Application withdrawn", applicationService.withdrawApplication(id)));
    }
}
