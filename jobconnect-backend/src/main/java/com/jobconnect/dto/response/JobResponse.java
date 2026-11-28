package com.jobconnect.dto.response;

import com.jobconnect.entity.enums.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobResponse {
    private Long id;
    private Long recruiterId;
    private String companyName;
    private String companyLogoUrl;
    private String companyLocation;
    private String companyIndustry;
    private String companyWebsite;
    private String companyDescription;
    private String title;
    private String description;
    private String responsibilities;
    private String requiredSkills;
    private String qualifications;
    private String location;
    private WorkMode workMode;
    private JobType jobType;
    private ExperienceLevel experienceLevel;
    private BigDecimal minSalary;
    private BigDecimal maxSalary;
    private Integer vacancies;
    private LocalDate applicationDeadline;
    private JobStatus status;
    private ApprovalStatus approvalStatus;
    private Boolean isFeatured;
    private long applicantCount;
    private boolean appliedByCurrentUser;
    private boolean savedByCurrentUser;
    private Instant createdAt;
    private Instant updatedAt;
}
