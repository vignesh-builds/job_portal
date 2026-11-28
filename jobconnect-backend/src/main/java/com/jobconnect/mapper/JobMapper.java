package com.jobconnect.mapper;

import com.jobconnect.dto.response.JobResponse;
import com.jobconnect.entity.Job;
import org.springframework.stereotype.Component;

@Component
public class JobMapper {

    public JobResponse toJobResponse(Job job, long applicantCount, boolean applied, boolean saved) {
        return JobResponse.builder()
            .id(job.getId())
            .recruiterId(job.getRecruiter().getId())
            .companyName(job.getRecruiter().getCompanyName())
            .companyLogoUrl(job.getRecruiter().getCompanyLogoUrl())
            .companyLocation(job.getRecruiter().getCompanyLocation())
            .companyIndustry(job.getRecruiter().getIndustry())
            .companyWebsite(job.getRecruiter().getCompanyWebsite())
            .companyDescription(job.getRecruiter().getCompanyDescription())
            .title(job.getTitle())
            .description(job.getDescription())
            .responsibilities(job.getResponsibilities())
            .requiredSkills(job.getRequiredSkills())
            .qualifications(job.getQualifications())
            .location(job.getLocation())
            .workMode(job.getWorkMode())
            .jobType(job.getJobType())
            .experienceLevel(job.getExperienceLevel())
            .minSalary(job.getMinSalary())
            .maxSalary(job.getMaxSalary())
            .vacancies(job.getVacancies())
            .applicationDeadline(job.getApplicationDeadline())
            .status(job.getStatus())
            .approvalStatus(job.getApprovalStatus())
            .isFeatured(job.getIsFeatured())
            .applicantCount(applicantCount)
            .appliedByCurrentUser(applied)
            .savedByCurrentUser(saved)
            .createdAt(job.getCreatedAt())
            .updatedAt(job.getUpdatedAt())
            .build();
    }
}
