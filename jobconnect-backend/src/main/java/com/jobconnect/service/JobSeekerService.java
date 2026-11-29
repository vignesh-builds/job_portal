package com.jobconnect.service;

import com.jobconnect.dto.request.JobSeekerProfileRequest;
import com.jobconnect.dto.response.DashboardStatsResponse;
import com.jobconnect.dto.response.JobResponse;
import com.jobconnect.dto.response.JobSeekerProfileResponse;
import com.jobconnect.dto.response.ResumeResponse;
import com.jobconnect.entity.JobSeekerProfile;
import com.jobconnect.entity.Resume;
import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.ApplicationStatus;
import com.jobconnect.entity.enums.ApprovalStatus;
import com.jobconnect.entity.enums.JobStatus;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.mapper.JobSeekerMapper;
import com.jobconnect.repository.*;
import com.jobconnect.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class JobSeekerService {

    private final JobSeekerProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final JobApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final JobService jobService;
    private final FileStorageService fileStorageService;
    private final JobSeekerMapper jobSeekerMapper;
    private final SecurityUtils securityUtils;

    @Transactional(readOnly = true)
    public JobSeekerProfileResponse getMyProfile() {
        JobSeekerProfile profile = getCurrentSeekerProfileWithDetails();
        return jobSeekerMapper.toProfileResponse(profile);
    }

    @Transactional
    public JobSeekerProfileResponse updateMyProfile(JobSeekerProfileRequest request) {
        JobSeekerProfile profile = getCurrentSeekerProfileWithDetails();
        User user = profile.getUser();

        user.setFullName(request.getFullName().trim());
        userRepository.save(user);

        profile.setPhone(request.getPhone());
        profile.setDateOfBirth(request.getDateOfBirth());
        profile.setLocation(request.getLocation());
        profile.setHeadline(request.getHeadline());
        profile.setSummary(request.getSummary());
        profile.setSkills(request.getSkills());
        profile.setDegree(request.getDegree());
        profile.setCollege(request.getCollege());
        profile.setGraduationYear(request.getGraduationYear());
        if (request.getExperienceLevel() != null) {
            profile.setExperienceLevel(request.getExperienceLevel());
        }
        profile.setWorkExperience(request.getWorkExperience());
        profile.setPortfolioUrl(request.getPortfolioUrl());
        profile.setGithubUrl(request.getGithubUrl());
        profile.setLinkedinUrl(request.getLinkedinUrl());
        profile.recalculateCompletionPercentage();

        JobSeekerProfile saved = profileRepository.save(profile);
        return jobSeekerMapper.toProfileResponse(saved);
    }

    @Transactional
public JobSeekerProfileResponse uploadProfilePhoto(MultipartFile file) {
    JobSeekerProfile profile = getCurrentSeekerProfileWithDetails();

    String storedName = fileStorageService.storeImage(file, false);

    String imageUrl = fileStorageService.getPublicFileUrl(
        "avatars/" + storedName
    );

    profile.setProfilePhotoUrl(imageUrl);
    profile.recalculateCompletionPercentage();

    return jobSeekerMapper.toProfileResponse(
        profileRepository.save(profile)
    );
}

    @Transactional
    public ResumeResponse uploadOrReplaceResume(MultipartFile file) {
        JobSeekerProfile profile = getCurrentSeekerProfileWithDetails();
        String storedFileName = fileStorageService.storeResumePdf(file);
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf";

        Resume existingResume = profile.getResume();
        if (existingResume != null) {
            fileStorageService.deleteResumeFile(existingResume.getStoredFileName());
            existingResume.setFileName(originalName);
            existingResume.setStoredFileName(storedFileName);
            existingResume.setFileUrl("/api/job-seeker/resume/download");
            existingResume.setFileSize(file.getSize());
            existingResume.setContentType("application/pdf");
            Resume updated = resumeRepository.save(existingResume);
            profile.recalculateCompletionPercentage();
            profileRepository.save(profile);
            return jobSeekerMapper.toResumeResponse(updated);
        }

        Resume resume = Resume.builder()
            .jobSeeker(profile)
            .fileName(originalName)
            .storedFileName(storedFileName)
            .fileUrl("/api/job-seeker/resume/download")
            .fileSize(file.getSize())
            .contentType("application/pdf")
            .build();

        Resume savedResume = resumeRepository.save(resume);
        profile.setResume(savedResume);
        profile.recalculateCompletionPercentage();
        profileRepository.save(profile);

        return jobSeekerMapper.toResumeResponse(savedResume);
    }

    @Transactional(readOnly = true)
    public ResumeResponse getMyResumeMetadata() {
        Long userId = securityUtils.getCurrentUserId();
        Resume resume = resumeRepository.findByJobSeekerUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("No resume uploaded yet"));
        return jobSeekerMapper.toResumeResponse(resume);
    }

    @Transactional(readOnly = true)
    public ResumeDownloadData downloadMyResume() {
        Long userId = securityUtils.getCurrentUserId();
        Resume resume = resumeRepository.findByJobSeekerUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("No resume uploaded yet"));
        Resource resource = fileStorageService.loadResumeAsResource(resume.getStoredFileName());
        return new ResumeDownloadData(resume.getFileName(), resource);
    }

    @Transactional
    public void deleteMyResume() {
        JobSeekerProfile profile = getCurrentSeekerProfileWithDetails();
        Resume resume = profile.getResume();
        if (resume == null) {
            throw new ResourceNotFoundException("No resume found to delete");
        }
        fileStorageService.deleteResumeFile(resume.getStoredFileName());
        profile.setResume(null);
        resumeRepository.delete(resume);
        profile.recalculateCompletionPercentage();
        profileRepository.save(profile);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        JobSeekerProfile profile = getCurrentSeekerProfileWithDetails();
        Long seekerId = profile.getId();

        long totalApps = applicationRepository.countByJobSeekerId(seekerId);
        long underReview = applicationRepository.countByJobSeekerIdAndStatus(seekerId, ApplicationStatus.UNDER_REVIEW);
        long shortlisted = applicationRepository.countByJobSeekerIdAndStatus(seekerId, ApplicationStatus.SHORTLISTED);
        long interviews = applicationRepository.countByJobSeekerIdAndStatus(seekerId, ApplicationStatus.INTERVIEW_SCHEDULED);
        long rejected = applicationRepository.countByJobSeekerIdAndStatus(seekerId, ApplicationStatus.REJECTED);
        long hired = applicationRepository.countByJobSeekerIdAndStatus(seekerId, ApplicationStatus.HIRED);
        long savedJobs = savedJobRepository.countByJobSeekerId(seekerId);

        List<JobResponse> recentJobs = jobRepository
            .findTop8ByStatusAndApprovalStatusOrderByCreatedAtDesc(JobStatus.ACTIVE, ApprovalStatus.APPROVED)
            .stream()
            .map(job -> jobService.mapJobWithUserContext(job, Optional.of(profile)))
            .toList();

        List<Map<String, Object>> chartData = List.of(
            Map.of("name", "Applied", "count", applicationRepository.countByJobSeekerIdAndStatus(seekerId, ApplicationStatus.APPLIED)),
            Map.of("name", "Under Review", "count", underReview),
            Map.of("name", "Shortlisted", "count", shortlisted),
            Map.of("name", "Interview", "count", interviews),
            Map.of("name", "Hired", "count", hired),
            Map.of("name", "Rejected", "count", rejected)
        );

        return DashboardStatsResponse.builder()
            .profileCompletion(profile.getCompletionPercentage())
            .totalApplications(totalApps)
            .underReviewApplications(underReview)
            .shortlistedApplications(shortlisted)
            .interviewScheduledApplications(interviews)
            .rejectedApplications(rejected)
            .hiredApplications(hired)
            .savedJobsCount(savedJobs)
            .recentJobs(recentJobs)
            .recommendedJobs(recentJobs.stream().limit(4).toList())
            .chartData(chartData)
            .build();
    }

    public JobSeekerProfile getCurrentSeekerProfileWithDetails() {
        Long userId = securityUtils.getCurrentUserId();
        return profileRepository.findByUserIdWithDetails(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Job seeker profile not found"));
    }

    public record ResumeDownloadData(String fileName, Resource resource) {}
}
