package com.jobconnect.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecruiterProfileRequest {

    @NotBlank(message = "Recruiter full name is required")
    @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
    private String fullName;

    @NotBlank(message = "Company name is required")
    @Size(min = 2, max = 180, message = "Company name must be between 2 and 180 characters")
    private String companyName;

    @Size(max = 300, message = "Company website must not exceed 300 characters")
    private String companyWebsite;

    @Size(max = 100, message = "Industry must not exceed 100 characters")
    private String industry;

    @Size(max = 4000, message = "Company description must not exceed 4000 characters")
    private String companyDescription;

    @Size(max = 150, message = "Company location must not exceed 150 characters")
    private String companyLocation;

    @Size(max = 50, message = "Company size must not exceed 50 characters")
    private String companySize;
}
