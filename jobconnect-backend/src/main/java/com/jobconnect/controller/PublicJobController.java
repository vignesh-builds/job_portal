package com.jobconnect.controller;

import com.jobconnect.dto.response.*;
import com.jobconnect.entity.enums.ExperienceLevel;
import com.jobconnect.entity.enums.JobType;
import com.jobconnect.entity.enums.WorkMode;
import com.jobconnect.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Public Jobs & Discovery", description = "Public job search, filtering, job details, companies & platform stats")
public class PublicJobController {

    private final JobService jobService;

    @GetMapping("/api/jobs")
    @Operation(summary = "Search and filter approved active jobs with pagination and sorting")
    public ResponseEntity<ApiResponse<PagedResponse<JobResponse>>> searchJobs(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String skill,
        @RequestParam(required = false) String location,
        @RequestParam(required = false) String company,
        @RequestParam(required = false) JobType jobType,
        @RequestParam(required = false) WorkMode workMode,
        @RequestParam(required = false) ExperienceLevel experienceLevel,
        @RequestParam(required = false) BigDecimal minSalary,
        @RequestParam(required = false) Integer postedWithinDays,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String sortDir
    ) {
        PagedResponse<JobResponse> response = jobService.searchPublicJobs(
            keyword, skill, location, company, jobType, workMode,
            experienceLevel, minSalary, postedWithinDays, page, size, sortBy, sortDir
        );
        return ResponseEntity.ok(ApiResponse.success("Jobs fetched successfully", response));
    }

    @GetMapping("/api/jobs/{id}")
    @Operation(summary = "Get detailed information for a specific approved job")
    public ResponseEntity<ApiResponse<JobResponse>> getJobDetails(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Job details fetched", jobService.getPublicJobById(id)));
    }

    @GetMapping("/api/public/jobs/featured")
    @Operation(summary = "Get featured jobs for the landing page")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getFeaturedJobs() {
        return ResponseEntity.ok(ApiResponse.success("Featured jobs fetched", jobService.getFeaturedJobs()));
    }

    @GetMapping("/api/public/jobs/latest")
    @Operation(summary = "Get latest approved jobs for the landing page")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getLatestJobs() {
        return ResponseEntity.ok(ApiResponse.success("Latest jobs fetched", jobService.getLatestJobs()));
    }

    @GetMapping("/api/public/companies")
    @Operation(summary = "Browse active hiring companies")
    public ResponseEntity<ApiResponse<PagedResponse<RecruiterProfileResponse>>> getCompanies(
        @RequestParam(required = false) String keyword,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success("Companies fetched", jobService.getPublicCompanies(keyword, page, size)));
    }

    @GetMapping("/api/public/stats")
    @Operation(summary = "Get public platform statistics")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getPlatformStats() {
        return ResponseEntity.ok(ApiResponse.success("Platform statistics fetched", jobService.getPublicPlatformStats()));
    }
}
