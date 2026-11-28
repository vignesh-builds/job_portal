package com.jobconnect.mapper;

import com.jobconnect.dto.response.JobSeekerProfileResponse;
import com.jobconnect.dto.response.ResumeResponse;
import com.jobconnect.entity.JobSeekerProfile;
import com.jobconnect.entity.Resume;
import org.springframework.stereotype.Component;

@Component
public class JobSeekerMapper {

    public ResumeResponse toResumeResponse(Resume resume) {
        if (resume == null) {
            return null;
        }
        return ResumeResponse.builder()
            .id(resume.getId())
            .fileName(resume.getFileName())
            .fileUrl(resume.getFileUrl())
            .fileSize(resume.getFileSize())
            .contentType(resume.getContentType())
            .uploadedAt(resume.getUploadedAt())
            .build();
    }

    public JobSeekerProfileResponse toProfileResponse(JobSeekerProfile profile) {
        return JobSeekerProfileResponse.builder()
            .id(profile.getId())
            .userId(profile.getUser().getId())
            .fullName(profile.getUser().getFullName())
            .email(profile.getUser().getEmail())
            .phone(profile.getPhone())
            .profilePhotoUrl(profile.getProfilePhotoUrl())
            .dateOfBirth(profile.getDateOfBirth())
            .location(profile.getLocation())
            .headline(profile.getHeadline())
            .summary(profile.getSummary())
            .skills(profile.getSkills())
            .degree(profile.getDegree())
            .college(profile.getCollege())
            .graduationYear(profile.getGraduationYear())
            .experienceLevel(profile.getExperienceLevel())
            .workExperience(profile.getWorkExperience())
            .portfolioUrl(profile.getPortfolioUrl())
            .githubUrl(profile.getGithubUrl())
            .linkedinUrl(profile.getLinkedinUrl())
            .completionPercentage(profile.getCompletionPercentage())
            .resume(toResumeResponse(profile.getResume()))
            .updatedAt(profile.getUpdatedAt())
            .build();
    }
}
