package com.jobconnect.dto.response;

import com.jobconnect.entity.enums.ExperienceLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSeekerProfileResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String profilePhotoUrl;
    private LocalDate dateOfBirth;
    private String location;
    private String headline;
    private String summary;
    private String skills;
    private String degree;
    private String college;
    private Integer graduationYear;
    private ExperienceLevel experienceLevel;
    private String workExperience;
    private String portfolioUrl;
    private String githubUrl;
    private String linkedinUrl;
    private Integer completionPercentage;
    private ResumeResponse resume;
    private Instant updatedAt;
}
