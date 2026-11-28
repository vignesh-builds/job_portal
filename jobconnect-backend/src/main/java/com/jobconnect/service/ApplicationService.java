package com.jobconnect.service;

import com.jobconnect.dto.request.ApplicationRequest;
import com.jobconnect.dto.response.ApplicationResponse;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.JobApplication;
import com.jobconnect.entity.JobSeekerProfile;
import com.jobconnect.entity.Resume;
import com.jobconnect.entity.enums.ApplicationStatus;
import com.jobconnect.entity.enums.ApprovalStatus;
import com.jobconnect.entity.enums.JobStatus;
import com.jobconnect.entity.enums.NotificationType;
import com.jobconnect.exception.BadRequestException;
import com.jobconnect.exception.DuplicateResourceException;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.exception.UnauthorizedActionException;
import com.jobconnect.mapper.ApplicationMapper;
import com.jobconnect.repository.JobApplicationRepository;
import com.jobconnect.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final JobSeekerService jobSeekerService;
    private final NotificationService notificationService;
    private final ApplicationMapper applicationMapper;

    @Transactional
    public ApplicationResponse applyForJob(ApplicationRequest request, MultipartFile resumeFile) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();

        Job job = jobRepository.findByIdWithRecruiter(request.getJobId())
            .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + request.getJobId()));

        if (job.getApprovalStatus() != ApprovalStatus.APPROVED || job.getStatus() != JobStatus.ACTIVE) {
            throw new BadRequestException("This job is no longer accepting applications");
        }

        if (job.getApplicationDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("The application deadline for this job has passed");
        }

        if (applicationRepository.existsByJobIdAndJobSeekerId(job.getId(), seeker.getId())) {
            throw new DuplicateResourceException("You have already applied for this job");
        }

        if (resumeFile != null && !resumeFile.isEmpty()) {
            jobSeekerService.uploadOrReplaceResume(resumeFile);
            seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();
        }

        Resume activeResume = seeker.getResume();
        if (activeResume == null) {
            throw new BadRequestException("Please upload a PDF resume before applying for a job");
        }

        JobApplication application = JobApplication.builder()
            .job(job)
            .jobSeeker(seeker)
            .resumeUrl("/api/recruiter/applications/" + seeker.getId() + "/resume")
            .resumeFileName(activeResume.getFileName())
            .coverLetter(request.getCoverLetter())
            .status(ApplicationStatus.APPLIED)
            .build();

        JobApplication saved = applicationRepository.save(application);

        // Notify Recruiter
        notificationService.createNotification(
            job.getRecruiter().getUser(),
            "New Job Application Received",
            seeker.getUser().getFullName() + " applied for " + job.getTitle(),
            NotificationType.APPLICATION_UPDATE,
            saved.getId()
        );

        return applicationMapper.toApplicationResponse(saved, false);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications() {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();
        return applicationRepository.findAllByJobSeekerIdWithJob(seeker.getId())
            .stream()
            .map(app -> applicationMapper.toApplicationResponse(app, true))
            .toList();
    }

    @Transactional
    public ApplicationResponse withdrawApplication(Long applicationId) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();
        JobApplication application = applicationRepository.findByIdWithFullDetails(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJobSeeker().getId().equals(seeker.getId())) {
            throw new UnauthorizedActionException("You cannot withdraw another user's application");
        }

        if (application.getStatus() == ApplicationStatus.HIRED
            || application.getStatus() == ApplicationStatus.REJECTED
            || application.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Cannot withdraw application in status: " + application.getStatus());
        }

        application.setStatus(ApplicationStatus.WITHDRAWN);
        JobApplication updated = applicationRepository.save(application);
        return applicationMapper.toApplicationResponse(updated, false);
    }
}
