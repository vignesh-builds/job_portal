package com.jobconnect.service;

import com.jobconnect.dto.request.ApplicationStatusRequest;
import com.jobconnect.dto.request.JobRequest;
import com.jobconnect.dto.request.RecruiterProfileRequest;
import com.jobconnect.dto.response.*;
import com.jobconnect.entity.*;
import com.jobconnect.entity.enums.*;
import com.jobconnect.exception.BadRequestException;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.exception.UnauthorizedActionException;
import com.jobconnect.mapper.ApplicationMapper;
import com.jobconnect.mapper.JobMapper;
import com.jobconnect.mapper.RecruiterMapper;
import com.jobconnect.repository.*;
import com.jobconnect.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RecruiterService {

    private final RecruiterProfileRepository recruiterProfileRepository;
    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final ResumeRepository resumeRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final RecruiterMapper recruiterMapper;
    private final JobMapper jobMapper;
    private final ApplicationMapper applicationMapper;
    private final SecurityUtils securityUtils;

    @Transactional(readOnly = true)
    public RecruiterProfileResponse getMyProfile() {
        RecruiterProfile recruiter = getCurrentRecruiter();
        long activeJobs = jobRepository.countByRecruiterIdAndStatus(recruiter.getId(), JobStatus.ACTIVE);
        return recruiterMapper.toProfileResponse(recruiter, activeJobs);
    }

    @Transactional
    public RecruiterProfileResponse updateMyProfile(RecruiterProfileRequest request) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        User user = recruiter.getUser();

        user.setFullName(request.getFullName().trim());
        userRepository.save(user);

        recruiter.setCompanyName(request.getCompanyName().trim());
        recruiter.setCompanyWebsite(request.getCompanyWebsite());
        recruiter.setIndustry(request.getIndustry());
        recruiter.setCompanyDescription(request.getCompanyDescription());
        recruiter.setCompanyLocation(request.getCompanyLocation());
        recruiter.setCompanySize(request.getCompanySize());

        RecruiterProfile saved = recruiterProfileRepository.save(recruiter);
        long activeJobs = jobRepository.countByRecruiterIdAndStatus(saved.getId(), JobStatus.ACTIVE);
        return recruiterMapper.toProfileResponse(saved, activeJobs);
    }

    
@Transactional
public RecruiterProfileResponse uploadCompanyLogo(MultipartFile file) {
    RecruiterProfile recruiter = getCurrentRecruiter();

    String storedFileName = fileStorageService.storeImage(file, true);

    String logoUrl = fileStorageService.getPublicFileUrl(
        "logos/" + storedFileName
    );

    recruiter.setCompanyLogoUrl(logoUrl);

    RecruiterProfile saved = recruiterProfileRepository.save(recruiter);
    long activeJobs = jobRepository.countByRecruiterIdAndStatus(
        saved.getId(), JobStatus.ACTIVE
    );

    return recruiterMapper.toProfileResponse(saved, activeJobs);
}


    @Transactional
    public JobResponse createJob(JobRequest request) {
        RecruiterProfile recruiter = getCurrentRecruiter();

        Job job = Job.builder()
            .recruiter(recruiter)
            .title(request.getTitle().trim())
            .description(request.getDescription().trim())
            .responsibilities(request.getResponsibilities().trim())
            .requiredSkills(request.getRequiredSkills().trim())
            .qualifications(request.getQualifications().trim())
            .location(request.getLocation().trim())
            .workMode(request.getWorkMode())
            .jobType(request.getJobType())
            .experienceLevel(request.getExperienceLevel())
            .minSalary(request.getMinSalary())
            .maxSalary(request.getMaxSalary())
            .vacancies(request.getVacancies())
            .applicationDeadline(request.getApplicationDeadline())
            .status(JobStatus.ACTIVE)
            .approvalStatus(ApprovalStatus.PENDING)
            .isFeatured(false)
            .build();

        Job saved = jobRepository.save(job);
        return jobMapper.toJobResponse(saved, 0, false, false);
    }

    @Transactional(readOnly = true)
    public PagedResponse<JobResponse> getMyJobs(int page, int size) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), Sort.by(Sort.Direction.DESC, "createdAt"));

        Page<JobResponse> mapped = jobRepository.findByRecruiterId(recruiter.getId(), pageable)
            .map(job -> jobMapper.toJobResponse(job, applicationRepository.countByJobId(job.getId()), false, false));

        return PagedResponse.from(mapped);
    }

    @Transactional
    public JobResponse updateJob(Long jobId, JobRequest request) {
        Job job = getOwnedJob(jobId);

        job.setTitle(request.getTitle().trim());
        job.setDescription(request.getDescription().trim());
        job.setResponsibilities(request.getResponsibilities().trim());
        job.setRequiredSkills(request.getRequiredSkills().trim());
        job.setQualifications(request.getQualifications().trim());
        job.setLocation(request.getLocation().trim());
        job.setWorkMode(request.getWorkMode());
        job.setJobType(request.getJobType());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setMinSalary(request.getMinSalary());
        job.setMaxSalary(request.getMaxSalary());
        job.setVacancies(request.getVacancies());
        job.setApplicationDeadline(request.getApplicationDeadline());

        Job saved = jobRepository.save(job);
        return jobMapper.toJobResponse(saved, applicationRepository.countByJobId(saved.getId()), false, false);
    }

    @Transactional
    public JobResponse toggleJobStatus(Long jobId, JobStatus newStatus) {
        if (newStatus != JobStatus.ACTIVE && newStatus != JobStatus.CLOSED) {
            throw new BadRequestException("Recruiters can only set job status to ACTIVE or CLOSED");
        }
        Job job = getOwnedJob(jobId);
        job.setStatus(newStatus);
        Job saved = jobRepository.save(job);
        return jobMapper.toJobResponse(saved, applicationRepository.countByJobId(saved.getId()), false, false);
    }

    @Transactional
    public void deleteJob(Long jobId) {
        Job job = getOwnedJob(jobId);
        jobRepository.delete(job);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> getApplicantsForJob(
        Long jobId,
        ApplicationStatus status,
        String keyword,
        int page,
        int size
    ) {
        Job job = getOwnedJob(jobId);
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), Sort.by(Sort.Direction.DESC, "appliedAt"));

        Page<ApplicationResponse> mapped = applicationRepository
            .findApplicantsByJobId(job.getId(), status, keyword, pageable)
            .map(app -> applicationMapper.toApplicationResponse(app, true));

        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationDetails(Long applicationId) {
        JobApplication application = getOwnedApplication(applicationId);
        return applicationMapper.toApplicationResponse(application, true);
    }

    @Transactional(readOnly = true)
    public JobSeekerService.ResumeDownloadData downloadApplicantResume(Long applicationId) {
        JobApplication application = getOwnedApplication(applicationId);
        Resume resume = resumeRepository.findByJobSeekerId(application.getJobSeeker().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Applicant resume file not found"));
        return new JobSeekerService.ResumeDownloadData(
            resume.getFileName(),
            fileStorageService.loadResumeAsResource(resume.getStoredFileName())
        );
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long applicationId, ApplicationStatusRequest request) {
        JobApplication application = getOwnedApplication(applicationId);

        if (application.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Cannot update an application that was withdrawn by the candidate");
        }

        application.setStatus(request.getStatus());
        if (request.getRecruiterNotes() != null) {
            application.setRecruiterNotes(request.getRecruiterNotes());
        }

        JobApplication updated = applicationRepository.save(application);

        notificationService.createNotification(
            application.getJobSeeker().getUser(),
            "Application Status Updated",
            "Your application for " + application.getJob().getTitle() + " at "
                + application.getJob().getRecruiter().getCompanyName() + " is now " + request.getStatus().name(),
            NotificationType.APPLICATION_UPDATE,
            updated.getId()
        );

        return applicationMapper.toApplicationResponse(updated, true);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Long recruiterId = recruiter.getId();

        long totalJobs = jobRepository.countByRecruiterId(recruiterId);
        long activeJobs = jobRepository.countByRecruiterIdAndStatus(recruiterId, JobStatus.ACTIVE);
        long closedJobs = jobRepository.countByRecruiterIdAndStatus(recruiterId, JobStatus.CLOSED);
        long totalApplicants = applicationRepository.countByJobRecruiterId(recruiterId);
        long shortlisted = applicationRepository.countByJobRecruiterIdAndStatus(recruiterId, ApplicationStatus.SHORTLISTED);
        long interviews = interviewRepository.countByApplicationJobRecruiterIdAndStatus(recruiterId, InterviewStatus.SCHEDULED);
        long hired = applicationRepository.countByJobRecruiterIdAndStatus(recruiterId, ApplicationStatus.HIRED);

        List<ApplicationResponse> recentApplicants = applicationRepository
            .findTop5ByJobRecruiterIdOrderByAppliedAtDesc(recruiterId)
            .stream()
            .map(app -> applicationMapper.toApplicationResponse(app, false))
            .toList();

        List<Map<String, Object>> chartData = List.of(
            Map.of("stage", "Total Applicants", "count", totalApplicants),
            Map.of("stage", "Under Review", "count", applicationRepository.countByJobRecruiterIdAndStatus(recruiterId, ApplicationStatus.UNDER_REVIEW)),
            Map.of("stage", "Shortlisted", "count", shortlisted),
            Map.of("stage", "Interviews", "count", interviews),
            Map.of("stage", "Hired", "count", hired)
        );

        return DashboardStatsResponse.builder()
            .totalJobsPosted(totalJobs)
            .activeJobs(activeJobs)
            .closedJobs(closedJobs)
            .totalApplicants(totalApplicants)
            .shortlistedCandidates(shortlisted)
            .interviewsScheduled(interviews)
            .hiredCandidates(hired)
            .recentApplicants(recentApplicants)
            .chartData(chartData)
            .build();
    }

    public RecruiterProfile getCurrentRecruiter() {
        Long userId = securityUtils.getCurrentUserId();
        return recruiterProfileRepository.findByUserIdWithUser(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));
    }

    public Job getOwnedJob(Long jobId) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        Job job = jobRepository.findByIdWithRecruiter(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedActionException("You do not have permission to manage another recruiter's job");
        }
        return job;
    }

    public JobApplication getOwnedApplication(Long applicationId) {
        RecruiterProfile recruiter = getCurrentRecruiter();
        JobApplication application = applicationRepository.findByIdWithFullDetails(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + applicationId));

        if (!application.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedActionException("You do not have permission to access applicants for another recruiter's job");
        }
        return application;
    }
}
