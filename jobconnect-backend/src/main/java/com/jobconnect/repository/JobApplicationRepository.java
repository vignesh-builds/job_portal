
package com.jobconnect.repository;

import com.jobconnect.entity.JobApplication;
import com.jobconnect.entity.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    boolean existsByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    Optional<JobApplication> findByJobIdAndJobSeekerId(Long jobId, Long jobSeekerId);

    @Query("""
        SELECT a FROM JobApplication a
        JOIN FETCH a.job j
        JOIN FETCH j.recruiter
        WHERE a.jobSeeker.id = :jobSeekerId
        ORDER BY a.appliedAt DESC
        """)
    List<JobApplication> findAllByJobSeekerIdWithJob(
        @Param("jobSeekerId") Long jobSeekerId
    );

    @Query("""
        SELECT a FROM JobApplication a
        JOIN FETCH a.job j
        JOIN FETCH a.jobSeeker js
        JOIN FETCH js.user u
        WHERE j.id = :jobId
          AND (:status IS NULL OR a.status = :status)
          AND (:keyword IS NULL OR :keyword = '' OR
               LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(js.skills) LIKE LOWER(CONCAT('%', :keyword, '%')))
        """)
    Page<JobApplication> findApplicantsByJobId(
        @Param("jobId") Long jobId,
        @Param("status") ApplicationStatus status,
        @Param("keyword") String keyword,
        Pageable pageable
    );

    @Query("""
        SELECT a FROM JobApplication a
        JOIN FETCH a.job j
        JOIN FETCH j.recruiter r
        JOIN FETCH a.jobSeeker js
        JOIN FETCH js.user u
        WHERE a.id = :applicationId
        """)
    Optional<JobApplication> findByIdWithFullDetails(
        @Param("applicationId") Long applicationId
    );

    long countByJobSeekerId(Long jobSeekerId);

    long countByJobSeekerIdAndStatus(
        Long jobSeekerId,
        ApplicationStatus status
    );

    long countByJobRecruiterId(Long recruiterId);

    long countByJobRecruiterIdAndStatus(
        Long recruiterId,
        ApplicationStatus status
    );

    long countByJobId(Long jobId);

    long countByStatus(ApplicationStatus status);

    @Query("""
        SELECT a.job.id, COUNT(a)
        FROM JobApplication a
        WHERE a.job.id IN :jobIds
        GROUP BY a.job.id
        """)
    List<Object[]> countApplicationsByJobIds(
        @Param("jobIds") List<Long> jobIds
    );

    List<JobApplication> findTop5ByJobRecruiterIdOrderByAppliedAtDesc(
        Long recruiterId
    );
}
