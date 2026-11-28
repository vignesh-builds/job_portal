package com.jobconnect.mapper;

import com.jobconnect.dto.response.InterviewResponse;
import com.jobconnect.entity.Interview;
import org.springframework.stereotype.Component;

@Component
public class InterviewMapper {

    public InterviewResponse toInterviewResponse(Interview interview) {
        return InterviewResponse.builder()
            .id(interview.getId())
            .applicationId(interview.getApplication().getId())
            .jobId(interview.getApplication().getJob().getId())
            .jobTitle(interview.getApplication().getJob().getTitle())
            .companyName(interview.getApplication().getJob().getRecruiter().getCompanyName())
            .candidateName(interview.getApplication().getJobSeeker().getUser().getFullName())
            .candidateEmail(interview.getApplication().getJobSeeker().getUser().getEmail())
            .interviewDate(interview.getInterviewDate())
            .interviewTime(interview.getInterviewTime())
            .interviewType(interview.getInterviewType())
            .locationOrLink(interview.getLocationOrLink())
            .notes(interview.getNotes())
            .status(interview.getStatus())
            .createdAt(interview.getCreatedAt())
            .build();
    }
}
