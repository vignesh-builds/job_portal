package com.jobconnect.mapper;

import com.jobconnect.dto.response.ApplicationResponse;
import com.jobconnect.dto.response.InterviewResponse;
import com.jobconnect.entity.JobApplication;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ApplicationMapper {

    private final InterviewMapper interviewMapper;

    public ApplicationResponse toApplicationResponse(JobApplication app, boolean includeInterviews) {
        List<InterviewResponse> interviewList = Collections.emptyList();
        if (includeInterviews && app.getInterviews() != null) {
            interviewList = app.getInterviews().stream()
                .map(interviewMapper::toInterviewResponse)
                .toList();
        }

        return ApplicationResponse.builder()
            .id(app.getId())
            .jobId(app.getJob().getId())
            .jobTitle(app.getJob().getTitle())
            .jobLocation(app.getJob().getLocation())
            .jobType(app.getJob().getJobType())
            .workMode(app.getJob().getWorkMode())
            .companyName(app.getJob().getRecruiter().getCompanyName())
            .companyLogoUrl(app.getJob().getRecruiter().getCompanyLogoUrl())
            .jobSeekerId(app.getJobSeeker().getId())
            .applicantName(app.getJobSeeker().getUser().getFullName())
            .applicantEmail(app.getJobSeeker().getUser().getEmail())
            .applicantPhone(app.getJobSeeker().getPhone())
            .applicantLocation(app.getJobSeeker().getLocation())
            .applicantSkills(app.getJobSeeker().getSkills())
            .applicantDegree(app.getJobSeeker().getDegree())
            .applicantCollege(app.getJobSeeker().getCollege())
            .applicantExperienceLevel(app.getJobSeeker().getExperienceLevel() != null
                ? app.getJobSeeker().getExperienceLevel().name() : null)
            .resumeUrl(app.getResumeUrl())
            .resumeFileName(app.getResumeFileName())
            .coverLetter(app.getCoverLetter())
            .status(app.getStatus())
            .recruiterNotes(app.getRecruiterNotes())
            .appliedAt(app.getAppliedAt())
            .updatedAt(app.getUpdatedAt())
            .interviews(interviewList)
            .build();
    }
}
