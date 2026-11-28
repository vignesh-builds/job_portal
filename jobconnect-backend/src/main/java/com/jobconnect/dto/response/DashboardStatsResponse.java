package com.jobconnect.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DashboardStatsResponse {
    // Job Seeker KPIs
    private Integer profileCompletion;
    private Long totalApplications;
    private Long underReviewApplications;
    private Long shortlistedApplications;
    private Long interviewScheduledApplications;
    private Long rejectedApplications;
    private Long hiredApplications;
    private Long savedJobsCount;
    private List<JobResponse> recommendedJobs;
    private List<JobResponse> recentJobs;

    // Recruiter KPIs
    private Long totalJobsPosted;
    private Long activeJobs;
    private Long closedJobs;
    private Long totalApplicants;
    private Long shortlistedCandidates;
    private Long interviewsScheduled;
    private Long hiredCandidates;
    private List<ApplicationResponse> recentApplicants;

    // Admin / Public KPIs
    private Long totalUsers;
    private Long totalJobSeekers;
    private Long totalRecruiters;
    private Long totalJobs;
    private Long pendingJobApprovals;
    private Long totalInterviews;
    private Long totalCompanies;

    // Chart Data
    private List<Map<String, Object>> chartData;
}
