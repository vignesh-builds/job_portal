package com.jobconnect.dto.response;

import com.jobconnect.entity.enums.InterviewStatus;
import com.jobconnect.entity.enums.InterviewType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewResponse {
    private Long id;
    private Long applicationId;
    private Long jobId;
    private String jobTitle;
    private String companyName;
    private String candidateName;
    private String candidateEmail;
    private LocalDate interviewDate;
    private LocalTime interviewTime;
    private InterviewType interviewType;
    private String locationOrLink;
    private String notes;
    private InterviewStatus status;
    private Instant createdAt;
}
