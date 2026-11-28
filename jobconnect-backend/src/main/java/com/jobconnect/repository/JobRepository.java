package com.jobconnect.repository;

import com.jobconnect.entity.Job;
import com.jobconnect.entity.enums.ApprovalStatus;
import com.jobconnect.entity.enums.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    @Query("SELECT j FROM Job j JOIN FETCH j.recruiter r JOIN FETCH r.user WHERE j.id = :id")
    Optional<Job> findByIdWithRecruiter(@Param("id") Long id);

    Page<Job> findByRecruiterId(Long recruiterId, Pageable pageable);

    List<Job> findTop6ByStatusAndApprovalStatusAndIsFeaturedTrueOrderByCreatedAtDesc(
        JobStatus status,
        ApprovalStatus approvalStatus
    );

    List<Job> findTop8ByStatusAndApprovalStatusOrderByCreatedAtDesc(
        JobStatus status,
        ApprovalStatus approvalStatus
    );

    long countByStatusAndApprovalStatus(JobStatus status, ApprovalStatus approvalStatus);

    long countByApprovalStatus(ApprovalStatus approvalStatus);

    long countByRecruiterId(Long recruiterId);

    long countByRecruiterIdAndStatus(Long recruiterId, JobStatus status);

    @Query("""
        SELECT j FROM Job j JOIN FETCH j.recruiter
        WHERE (:approvalStatus IS NULL OR j.approvalStatus = :approvalStatus)
          AND (:status IS NULL OR j.status = :status)
          AND (:keyword IS NULL OR :keyword = '' OR
               LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(j.recruiter.companyName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(j.location) LIKE LOWER(CONCAT('%', :keyword, '%')))
        """)
    Page<Job> searchAdminJobs(
        @Param("keyword") String keyword,
        @Param("approvalStatus") ApprovalStatus approvalStatus,
        @Param("status") JobStatus status,
        Pageable pageable
    );
}
