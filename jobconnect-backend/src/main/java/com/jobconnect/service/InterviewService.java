package com.jobconnect.service;

import com.jobconnect.dto.request.InterviewRequest;
import com.jobconnect.dto.response.InterviewResponse;
import com.jobconnect.entity.Interview;
import com.jobconnect.entity.JobApplication;
import com.jobconnect.entity.RecruiterProfile;
import com.jobconnect.entity.enums.ApplicationStatus;
import com.jobconnect.entity.enums.InterviewStatus;
import com.jobconnect.entity.enums.NotificationType;
import com.jobconnect.exception.BadRequestException;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.exception.UnauthorizedActionException;
import com.jobconnect.mapper.InterviewMapper;
import com.jobconnect.repository.InterviewRepository;
import com.jobconnect.repository.JobApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final JobApplicationRepository applicationRepository;
    private final RecruiterService recruiterService;
    private final NotificationService notificationService;
    private final InterviewMapper interviewMapper;

    @Transactional
    public InterviewResponse scheduleInterview(InterviewRequest request) {
        JobApplication application = recruiterService.getOwnedApplication(request.getApplicationId());

        if (application.getStatus() == ApplicationStatus.WITHDRAWN
            || application.getStatus() == ApplicationStatus.REJECTED) {
            throw new BadRequestException("Cannot schedule interview for application with status: " + application.getStatus());
        }

        Interview interview = Interview.builder()
            .application(application)
            .interviewDate(request.getInterviewDate())
            .interviewTime(request.getInterviewTime())
            .interviewType(request.getInterviewType())
            .locationOrLink(request.getLocationOrLink().trim())
            .notes(request.getNotes())
            .status(InterviewStatus.SCHEDULED)
            .build();

        Interview saved = interviewRepository.save(interview);

        application.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
        applicationRepository.save(application);

        notificationService.createNotification(
            application.getJobSeeker().getUser(),
            "Interview Scheduled - " + application.getJob().getTitle(),
            "Your " + request.getInterviewType().name() + " interview with "
                + application.getJob().getRecruiter().getCompanyName()
                + " is scheduled on " + request.getInterviewDate() + " at " + request.getInterviewTime(),
            NotificationType.INTERVIEW_SCHEDULED,
            saved.getId()
        );

        return interviewMapper.toInterviewResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<InterviewResponse> getRecruiterInterviews() {
        RecruiterProfile recruiter = recruiterService.getCurrentRecruiter();
        return interviewRepository.findAllByRecruiterId(recruiter.getId())
            .stream()
            .map(interviewMapper::toInterviewResponse)
            .toList();
    }

    @Transactional
    public InterviewResponse updateInterview(Long interviewId, InterviewRequest request) {
        Interview interview = getOwnedInterview(interviewId);

        interview.setInterviewDate(request.getInterviewDate());
        interview.setInterviewTime(request.getInterviewTime());
        interview.setInterviewType(request.getInterviewType());
        interview.setLocationOrLink(request.getLocationOrLink().trim());
        interview.setNotes(request.getNotes());

        Interview updated = interviewRepository.save(interview);

        notificationService.createNotification(
            interview.getApplication().getJobSeeker().getUser(),
            "Interview Rescheduled - " + interview.getApplication().getJob().getTitle(),
            "Your interview with " + interview.getApplication().getJob().getRecruiter().getCompanyName()
                + " has been updated to " + request.getInterviewDate() + " at " + request.getInterviewTime(),
            NotificationType.INTERVIEW_SCHEDULED,
            updated.getId()
        );

        return interviewMapper.toInterviewResponse(updated);
    }

    @Transactional
    public InterviewResponse cancelInterview(Long interviewId) {
        Interview interview = getOwnedInterview(interviewId);
        interview.setStatus(InterviewStatus.CANCELLED);
        Interview cancelled = interviewRepository.save(interview);

        notificationService.createNotification(
            interview.getApplication().getJobSeeker().getUser(),
            "Interview Cancelled - " + interview.getApplication().getJob().getTitle(),
            "Your scheduled interview with " + interview.getApplication().getJob().getRecruiter().getCompanyName()
                + " has been cancelled.",
            NotificationType.INTERVIEW_SCHEDULED,
            cancelled.getId()
        );

        return interviewMapper.toInterviewResponse(cancelled);
    }

    private Interview getOwnedInterview(Long interviewId) {
        RecruiterProfile recruiter = recruiterService.getCurrentRecruiter();
        Interview interview = interviewRepository.findByIdWithDetails(interviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Interview not found with ID: " + interviewId));

        if (!interview.getApplication().getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new UnauthorizedActionException("You do not have permission to manage another recruiter's interview");
        }
        return interview;
    }
}
