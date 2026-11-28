package com.jobconnect.controller;

import com.jobconnect.dto.response.*;
import com.jobconnect.entity.enums.ApprovalStatus;
import com.jobconnect.entity.enums.JobStatus;
import com.jobconnect.entity.enums.Role;
import com.jobconnect.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Management", description = "Platform analytics, user activation/deactivation & job moderation")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get platform-wide admin dashboard statistics and chart data")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDashboardStats() {
        return ResponseEntity.ok(ApiResponse.success("Admin dashboard loaded", adminService.getDashboardStats()));
    }

    @GetMapping("/users")
    @Operation(summary = "Search and filter all registered users")
    public ResponseEntity<ApiResponse<PagedResponse<UserResponse>>> getAllUsers(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) Role role,
        @RequestParam(required = false) Boolean isActive,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            "Users fetched",
            adminService.getAllUsers(keyword, role, isActive, page, size)
        ));
    }

    @PutMapping("/users/{id}/status")
    @Operation(summary = "Activate or deactivate a user account")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserStatus(
        @PathVariable Long id,
        @RequestParam boolean active
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            active ? "User account activated" : "User account deactivated",
            adminService.updateUserStatus(id, active)
        ));
    }

    @GetMapping("/jobs")
    @Operation(summary = "View and filter all job postings across the platform")
    public ResponseEntity<ApiResponse<PagedResponse<JobResponse>>> getAllJobs(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) ApprovalStatus approvalStatus,
        @RequestParam(required = false) JobStatus status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
            "Jobs fetched",
            adminService.getAllJobs(keyword, approvalStatus, status, page, size)
        ));
    }

    @PutMapping("/jobs/{id}/approve")
    @Operation(summary = "Approve a pending job posting")
    public ResponseEntity<ApiResponse<JobResponse>> approveJob(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Job approved", adminService.approveJob(id)));
    }

    @PutMapping("/jobs/{id}/reject")
    @Operation(summary = "Reject a job posting")
    public ResponseEntity<ApiResponse<JobResponse>> rejectJob(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Job rejected", adminService.rejectJob(id)));
    }

    @DeleteMapping("/jobs/{id}")
    @Operation(summary = "Delete an inappropriate job posting")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable Long id) {
        adminService.deleteJob(id);
        return ResponseEntity.ok(ApiResponse.success("Job deleted successfully"));
    }
}
