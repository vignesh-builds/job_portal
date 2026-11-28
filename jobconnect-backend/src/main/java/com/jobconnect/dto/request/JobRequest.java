package com.jobconnect.dto.request;

import com.jobconnect.entity.enums.ExperienceLevel;
import com.jobconnect.entity.enums.JobType;
import com.jobconnect.entity.enums.WorkMode;
import com.jobconnect.validation.ValidSalaryRange;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ValidSalaryRange
public class JobRequest {

    @NotBlank(message = "Job title is required")
    @Size(min = 3, max = 180, message = "Job title must be between 3 and 180 characters")
    private String title;

    @NotBlank(message = "Job description is required")
    @Size(min = 20, message = "Job description must be at least 20 characters")
    private String description;

    @NotBlank(message = "Responsibilities are required")
    private String responsibilities;

    @NotBlank(message = "Required skills are required")
    private String requiredSkills;

    @NotBlank(message = "Qualifications are required")
    private String qualifications;

    @NotBlank(message = "Job location is required")
    @Size(max = 150, message = "Location must not exceed 150 characters")
    private String location;

    @NotNull(message = "Work mode is required (ON_SITE, REMOTE, HYBRID)")
    private WorkMode workMode;

    @NotNull(message = "Job type is required")
    private JobType jobType;

    @NotNull(message = "Experience level is required")
    private ExperienceLevel experienceLevel;

    @DecimalMin(value = "0.0", inclusive = true, message = "Minimum salary cannot be negative")
    private BigDecimal minSalary;

    @DecimalMin(value = "0.0", inclusive = true, message = "Maximum salary cannot be negative")
    private BigDecimal maxSalary;

    @NotNull(message = "Number of vacancies is required")
    @Min(value = 1, message = "At least 1 vacancy is required")
    @Max(value = 500, message = "Vacancies cannot exceed 500")
    private Integer vacancies;

    @NotNull(message = "Application deadline is required")
    @Future(message = "Application deadline must be a future date")
    private LocalDate applicationDeadline;
}
