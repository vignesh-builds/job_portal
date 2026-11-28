package com.jobconnect.dto.request;

import com.jobconnect.entity.enums.InterviewType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewRequest {

    @NotNull(message = "Application ID is required")
    private Long applicationId;

    @NotNull(message = "Interview date is required")
    @FutureOrPresent(message = "Interview date cannot be in the past")
    private LocalDate interviewDate;

    @NotNull(message = "Interview time is required")
    private LocalTime interviewTime;

    @NotNull(message = "Interview type is required (ONLINE or OFFLINE)")
    private InterviewType interviewType;

    @NotBlank(message = "Interview location or meeting link is required")
    @Size(max = 500, message = "Location or meeting link must not exceed 500 characters")
    private String locationOrLink;

    @Size(max = 2000, message = "Interview notes must not exceed 2000 characters")
    private String notes;
}
