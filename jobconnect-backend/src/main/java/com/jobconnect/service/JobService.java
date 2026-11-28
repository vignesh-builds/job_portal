package com.jobconnect.service;

import com.jobconnect.dto.response.DashboardStatsResponse;
import com.jobconnect.dto.response.JobResponse;
import com.jobconnect.dto.response.PagedResponse;
import com.jobconnect.dto.response.RecruiterProfileResponse;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.JobSeekerProfile;
import com.jobconnect.entity.enums.*;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.mapper.JobMapper;
import com.jobconnect.mapper.RecruiterMapper;
import com.jobconnect.repository.*;
import com.jobconnect.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final JobSeekerProfileRepository jobSeekerProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final UserRepository userRepository;
    private final JobMapper jobMapper;
    private final RecruiterMapper recruiterMapper;

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> searchPublicJobs(
        String keyword,
        String skill,
        String location,
        String company,
        JobType jobType,
        WorkMode workMode,
        ExperienceLevel experienceLevel,
        BigDecimal minSalary,
        Integer postedWithinDays,
        int page,
        int size,
        String sortBy,
        String sortDir
    ) {
        Instant postedAfter = (postedWithinDays != null && postedWithinDays > 0)
            ? Instant.now().minus(postedWithinDays, ChronoUnit.DAYS)
            : null;

        Sort sort = Sort.by(
            "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC,
            sanitizeSortField(sortBy)
        );
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), sort);

        Specification<Job> spec = JobSpecification.filterPublicJobs(
            keyword, skill, location, company, jobType, workMode, experienceLevel, minSalary, postedAfter
        );

        Optional<JobSeekerProfile> currentSeeker = resolveCurrentJobSeeker();
        Page<JobResponse> mapped = jobRepository.findAll(spec, pageable)
            .map(job -> mapJobWithUserContext(job, currentSeeker));

        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public JobResponse getPublicJobById(Long jobId) {
        Job job = jobRepository.findByIdWithRecruiter(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        if (job.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new ResourceNotFoundException("Job posting is not publicly available");
        }

        Optional<JobSeekerProfile> currentSeeker = resolveCurrentJobSeeker();
        return mapJobWithUserContext(job, currentSeeker);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getFeaturedJobs() {
        Optional<JobSeekerProfile> currentSeeker = resolveCurrentJobSeeker();
        return jobRepository
            .findTop6ByStatusAndApprovalStatusAndIsFeaturedTrueOrderByCreatedAtDesc(
                JobStatus.ACTIVE, ApprovalStatus.APPROVED
            )
            .stream()
            .map(job -> mapJobWithUserContext(job, currentSeeker))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getLatestJobs() {
        Optional<JobSeekerProfile> currentSeeker = resolveCurrentJobSeeker();
        return jobRepository
            .findTop8ByStatusAndApprovalStatusOrderByCreatedAtDesc(
                JobStatus.ACTIVE, ApprovalStatus.APPROVED
            )
            .stream()
            .map(job -> mapJobWithUserContext(job, currentSeeker))
            .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<RecruiterProfileResponse> getPublicCompanies(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        Page<RecruiterProfileResponse> companies = recruiterProfileRepository
            .searchCompanies(keyword, pageable)
            .map(recruiter -> recruiterMapper.toProfileResponse(
                recruiter,
                jobRepository.countByRecruiterIdAndStatus(recruiter.getId(), JobStatus.ACTIVE)
            ));
        return PagedResponse.from(companies);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getPublicPlatformStats() {
        return DashboardStatsResponse.builder()
            .activeJobs(jobRepository.countByStatusAndApprovalStatus(JobStatus.ACTIVE, ApprovalStatus.APPROVED))
            .totalCompanies(recruiterProfileRepository.count())
            .totalJobSeekers(userRepository.countByRole(Role.JOB_SEEKER))
            .hiredCandidates(applicationRepository.countByStatus(ApplicationStatus.HIRED))
            .build();
    }

    public JobResponse mapJobWithUserContext(Job job, Optional<JobSeekerProfile> seekerOpt) {
        long applicantCount = applicationRepository.countByJobId(job.getId());
        boolean applied = seekerOpt
            .map(seeker -> applicationRepository.existsByJobIdAndJobSeekerId(job.getId(), seeker.getId()))
            .orElse(false);
        boolean saved = seekerOpt
            .map(seeker -> savedJobRepository.existsByJobIdAndJobSeekerId(job.getId(), seeker.getId()))
            .orElse(false);

        return jobMapper.toJobResponse(job, applicantCount, applied, saved);
    }

    private Optional<JobSeekerProfile> resolveCurrentJobSeeker() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()
            && auth.getPrincipal() instanceof CustomUserDetails details
            && details.getRole() == Role.JOB_SEEKER) {
            return jobSeekerProfileRepository.findByUserId(details.getId());
        }
        return Optional.empty();
    }

    private String sanitizeSortField(String sortBy) {
        if (sortBy == null) return "createdAt";
        return switch (sortBy) {
            case "minSalary", "maxSalary", "title", "applicationDeadline", "createdAt" -> sortBy;
            default -> "createdAt";
        };
    }
}
