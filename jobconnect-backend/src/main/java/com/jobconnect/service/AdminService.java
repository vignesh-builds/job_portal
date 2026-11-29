
package com.jobconnect.service;

import com.jobconnect.dto.response.DashboardStatsResponse;
import com.jobconnect.dto.response.JobResponse;
import com.jobconnect.dto.response.PagedResponse;
import com.jobconnect.dto.response.UserResponse;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.*;
import com.jobconnect.exception.BadRequestException;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.mapper.JobMapper;
import com.jobconnect.mapper.UserMapper;
import com.jobconnect.repository.*;
import com.jobconnect.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final NotificationService notificationService;
    private final UserMapper userMapper;
    private final JobMapper jobMapper;
    private final SecurityUtils securityUtils;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalSeekers = userRepository.countByRole(Role.JOB_SEEKER);
        long totalRecruiters = userRepository.countByRole(Role.RECRUITER);
        long totalJobs = jobRepository.count();
        long activeJobs = jobRepository.countByStatusAndApprovalStatus(
            JobStatus.ACTIVE, ApprovalStatus.APPROVED
        );
        long pendingApprovals = jobRepository.countByApprovalStatus(ApprovalStatus.PENDING);
        long totalApplications = applicationRepository.count();
        long totalInterviews = interviewRepository.count();

        List<Map<String, Object>> chartData = List.of(
            Map.of("category", "Job Seekers", "count", totalSeekers),
            Map.of("category", "Recruiters", "count", totalRecruiters),
            Map.of("category", "Active Jobs", "count", activeJobs),
            Map.of("category", "Pending Jobs", "count", pendingApprovals),
            Map.of("category", "Applications", "count", totalApplications),
            Map.of("category", "Interviews", "count", totalInterviews)
        );

        return DashboardStatsResponse.builder()
            .totalUsers(totalUsers)
            .totalJobSeekers(totalSeekers)
            .totalRecruiters(totalRecruiters)
            .totalJobs(totalJobs)
            .activeJobs(activeJobs)
            .pendingJobApprovals(pendingApprovals)
            .totalApplications(totalApplications)
            .totalInterviews(totalInterviews)
            .chartData(chartData)
            .build();
    }

    @Transactional(readOnly = true)
    public PagedResponse<UserResponse> getAllUsers(
        String keyword, Role role, Boolean isActive, int page, int size
    ) {
        Pageable pageable = PageRequest.of(
            Math.max(page, 0),
            Math.min(Math.max(size, 1), 50),
            Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<UserResponse> users = userRepository
            .searchUsers(keyword, role, isActive, pageable)
            .map(userMapper::toUserResponse);

        return PagedResponse.from(users);
    }

    @Transactional
    public UserResponse updateUserStatus(Long userId, boolean active) {
        Long currentAdminId = securityUtils.getCurrentUserId();

        if (currentAdminId.equals(userId) && !active) {
            throw new BadRequestException(
                "Administrators cannot deactivate their own account"
            );
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() ->
                new ResourceNotFoundException("User not found with ID: " + userId)
            );

        user.setIsActive(active);
        User saved = userRepository.save(user);

        return userMapper.toUserResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> getAllJobs(
        String keyword,
        ApprovalStatus approvalStatus,
        JobStatus status,
        int page,
        int size
    ) {
        Pageable pageable = PageRequest.of(
            Math.max(page, 0),
            Math.min(Math.max(size, 1), 50),
            Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<Job> jobPage = jobRepository.searchAdminJobs(
            keyword, approvalStatus, status, pageable
        );

        List<Long> jobIds = jobPage.getContent()
            .stream()
            .map(Job::getId)
            .toList();

        Map<Long, Long> applicantCounts = new HashMap<>();

        if (!jobIds.isEmpty()) {
            List<Object[]> countResults =
                applicationRepository.countApplicationsByJobIds(jobIds);

            for (Object[] result : countResults) {
                Long jobId = (Long) result[0];
                Long count = ((Number) result[1]).longValue();
                applicantCounts.put(jobId, count);
            }
        }

        Page<JobResponse> jobs = jobPage.map(job ->
            jobMapper.toJobResponse(
                job,
                applicantCounts.getOrDefault(job.getId(), 0L),
                false,
                false
            )
        );

        return PagedResponse.from(jobs);
    }

    @Transactional
    public JobResponse approveJob(Long jobId) {
        Job job = jobRepository.findByIdWithRecruiter(jobId)
            .orElseThrow(() ->
                new ResourceNotFoundException("Job not found with ID: " + jobId)
            );

        job.setApprovalStatus(ApprovalStatus.APPROVED);
        Job saved = jobRepository.save(job);

        notificationService.createNotification(
            job.getRecruiter().getUser(),
            "Job Posting Approved",
            "Your job posting '" + job.getTitle()
                + "' has been approved and is now live.",
            NotificationType.JOB_APPROVAL,
            saved.getId()
        );

        return jobMapper.toJobResponse(
            saved,
            applicationRepository.countByJobId(saved.getId()),
            false,
            false
        );
    }

    @Transactional
    public JobResponse rejectJob(Long jobId) {
        Job job = jobRepository.findByIdWithRecruiter(jobId)
            .orElseThrow(() ->
                new ResourceNotFoundException("Job not found with ID: " + jobId)
            );

        job.setApprovalStatus(ApprovalStatus.REJECTED);
        Job saved = jobRepository.save(job);

        notificationService.createNotification(
            job.getRecruiter().getUser(),
            "Job Posting Rejected",
            "Your job posting '" + job.getTitle()
                + "' did not meet platform guidelines and was rejected.",
            NotificationType.JOB_APPROVAL,
            saved.getId()
        );

        return jobMapper.toJobResponse(
            saved,
            applicationRepository.countByJobId(saved.getId()),
            false,
            false
        );
    }

    @Transactional
    public void deleteJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
            .orElseThrow(() ->
                new ResourceNotFoundException("Job not found with ID: " + jobId)
            );

        jobRepository.delete(job);
    }
}
