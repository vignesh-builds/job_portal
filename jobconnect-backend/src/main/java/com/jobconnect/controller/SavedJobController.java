package com.jobconnect.controller;

import com.jobconnect.dto.response.ApiResponse;
import com.jobconnect.dto.response.SavedJobResponse;
import com.jobconnect.service.SavedJobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/saved-jobs")
@RequiredArgsConstructor
@Tag(name = "Saved Jobs", description = "Save, view, and remove bookmarked jobs")
public class SavedJobController {

    private final SavedJobService savedJobService;

    @PostMapping("/{jobId}")
    @Operation(summary = "Save a job to bookmarks")
    public ResponseEntity<ApiResponse<SavedJobResponse>> saveJob(@PathVariable Long jobId) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Job saved to bookmarks", savedJobService.saveJob(jobId)));
    }

    @GetMapping
    @Operation(summary = "Get all saved jobs for current Job Seeker")
    public ResponseEntity<ApiResponse<List<SavedJobResponse>>> getSavedJobs() {
        return ResponseEntity.ok(ApiResponse.success("Saved jobs fetched", savedJobService.getMySavedJobs()));
    }

    @DeleteMapping("/{jobId}")
    @Operation(summary = "Remove a job from saved bookmarks")
    public ResponseEntity<ApiResponse<Void>> removeSavedJob(@PathVariable Long jobId) {
        savedJobService.removeSavedJob(jobId);
        return ResponseEntity.ok(ApiResponse.success("Job removed from saved list"));
    }
}
