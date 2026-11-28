package com.jobconnect.dto.response;

import com.jobconnect.entity.enums.ApplicationStatus;
import com.jobconnect.entity.enums.JobType;
import com.jobconnect.entity.enums.WorkMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private Long id;
    private Long jobId;
    private String jobTitle;
    private String jobLocation;
    private JobType jobType;
    private WorkMode workMode;
    private String companyName;
    private String companyLogoUrl;
    private Long jobSeekerId;
    private String applicantName;
    private String applicantEmail;
    private String applicantPhone;
    private String applicantLocation;
    private String applicantSkills;
    private String applicantDegree;
    private String applicantCollege;
    private String applicantExperienceLevel;
    private String resumeUrl;
    private String resumeFileName;
    private String coverLetter;
    private ApplicationStatus status;
    private String recruiterNotes;
    private Instant appliedAt;
    private Instant updatedAt;
    private List<InterviewResponse> interviews;
}
