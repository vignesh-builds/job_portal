package com.jobconnect.repository;

import com.jobconnect.entity.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    boolean existsByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    Optional<SavedJob> findByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    @Query("""
        SELECT s FROM SavedJob s
        JOIN FETCH s.job j
        JOIN FETCH j.recruiter
        WHERE s.jobSeeker.id = :jobSeekerId
        ORDER BY s.savedAt DESC
        """)
    List<SavedJob> findAllByJobSeekerIdWithJob(@Param("jobSeekerId") Long jobSeekerId);

    long countByJobSeekerId(Long jobSeekerId);
}
