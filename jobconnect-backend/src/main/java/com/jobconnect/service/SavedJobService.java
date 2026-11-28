package com.jobconnect.service;

import com.jobconnect.dto.response.SavedJobResponse;
import com.jobconnect.entity.Job;
import com.jobconnect.entity.JobSeekerProfile;
import com.jobconnect.entity.SavedJob;
import com.jobconnect.exception.DuplicateResourceException;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.repository.JobRepository;
import com.jobconnect.repository.SavedJobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final JobSeekerService jobSeekerService;
    private final JobService jobService;

    @Transactional
    public SavedJobResponse saveJob(Long jobId) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();
        Job job = jobRepository.findByIdWithRecruiter(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found with ID: " + jobId));

        if (savedJobRepository.existsByJobIdAndJobSeekerId(jobId, seeker.getId())) {
            throw new DuplicateResourceException("Job is already in your saved list");
        }

        SavedJob savedJob = SavedJob.builder()
            .job(job)
            .jobSeeker(seeker)
            .build();

        SavedJob saved = savedJobRepository.save(savedJob);
        return SavedJobResponse.builder()
            .id(saved.getId())
            .savedAt(saved.getSavedAt())
            .job(jobService.mapJobWithUserContext(job, Optional.of(seeker)))
            .build();
    }

    @Transactional(readOnly = true)
    public List<SavedJobResponse> getMySavedJobs() {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();
        return savedJobRepository.findAllByJobSeekerIdWithJob(seeker.getId())
            .stream()
            .map(saved -> SavedJobResponse.builder()
                .id(saved.getId())
                .savedAt(saved.getSavedAt())
                .job(jobService.mapJobWithUserContext(saved.getJob(), Optional.of(seeker)))
                .build())
            .toList();
    }

    @Transactional
    public void removeSavedJob(Long jobId) {
        JobSeekerProfile seeker = jobSeekerService.getCurrentSeekerProfileWithDetails();
        SavedJob savedJob = savedJobRepository.findByJobIdAndJobSeekerId(jobId, seeker.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Saved job entry not found"));
        savedJobRepository.delete(savedJob);
    }
}
