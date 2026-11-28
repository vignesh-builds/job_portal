package com.jobconnect.dto.request;

import com.jobconnect.entity.enums.ExperienceLevel;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSeekerProfileRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
    private String fullName;

    @Size(max = 25, message = "Phone number must not exceed 25 characters")
    private String phone;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @Size(max = 150, message = "Location must not exceed 150 characters")
    private String location;

    @Size(max = 200, message = "Headline must not exceed 200 characters")
    private String headline;

    @Size(max = 3000, message = "Summary must not exceed 3000 characters")
    private String summary;

    @Size(max = 2000, message = "Skills must not exceed 2000 characters")
    private String skills;

    @Size(max = 120, message = "Degree must not exceed 120 characters")
    private String degree;

    @Size(max = 180, message = "College name must not exceed 180 characters")
    private String college;

    @Min(value = 1970, message = "Graduation year must be valid")
    @Max(value = 2035, message = "Graduation year must be valid")
    private Integer graduationYear;

    private ExperienceLevel experienceLevel;

    @Size(max = 5000, message = "Work experience must not exceed 5000 characters")
    private String workExperience;

    @Size(max = 300, message = "Portfolio URL must not exceed 300 characters")
    private String portfolioUrl;

    @Size(max = 300, message = "GitHub URL must not exceed 300 characters")
    private String githubUrl;

    @Size(max = 300, message = "LinkedIn URL must not exceed 300 characters")
    private String linkedinUrl;
}
