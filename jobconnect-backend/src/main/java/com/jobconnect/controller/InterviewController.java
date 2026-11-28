package com.jobconnect.controller;

import com.jobconnect.dto.request.InterviewRequest;
import com.jobconnect.dto.response.ApiResponse;
import com.jobconnect.dto.response.InterviewResponse;
import com.jobconnect.service.InterviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recruiter/interviews")
@RequiredArgsConstructor
@Tag(name = "Recruiter Interviews", description = "Schedule, update, view & cancel candidate interviews")
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping
    @Operation(summary = "Schedule an online or offline interview for a candidate")
    public ResponseEntity<ApiResponse<InterviewResponse>> scheduleInterview(
        @Valid @RequestBody InterviewRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Interview scheduled successfully", interviewService.scheduleInterview(request)));
    }

    @GetMapping
    @Operation(summary = "View all interviews scheduled by current recruiter")
    public ResponseEntity<ApiResponse<List<InterviewResponse>>> getRecruiterInterviews() {
        return ResponseEntity.ok(ApiResponse.success("Interviews fetched", interviewService.getRecruiterInterviews()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Reschedule or update interview details")
    public ResponseEntity<ApiResponse<InterviewResponse>> updateInterview(
        @PathVariable Long id,
        @Valid @RequestBody InterviewRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Interview updated", interviewService.updateInterview(id, request)));
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel a scheduled interview")
    public ResponseEntity<ApiResponse<InterviewResponse>> cancelInterview(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Interview cancelled", interviewService.cancelInterview(id)));
    }
}
