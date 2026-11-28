package com.jobconnect.repository;

import com.jobconnect.entity.Interview;
import com.jobconnect.entity.enums.InterviewStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {

    @Query("""
        SELECT i FROM Interview i
        JOIN FETCH i.application a
        JOIN FETCH a.job j
        JOIN FETCH j.recruiter
        JOIN FETCH a.jobSeeker js
        JOIN FETCH js.user
        WHERE j.recruiter.id = :recruiterId
        ORDER BY i.interviewDate ASC, i.interviewTime ASC
        """)
    List<Interview> findAllByRecruiterId(@Param("recruiterId") Long recruiterId);

    @Query("""
        SELECT i FROM Interview i
        JOIN FETCH i.application a
        JOIN FETCH a.job j
        JOIN FETCH j.recruiter
        WHERE a.jobSeeker.id = :jobSeekerId
        ORDER BY i.interviewDate ASC, i.interviewTime ASC
        """)
    List<Interview> findAllByJobSeekerId(@Param("jobSeekerId") Long jobSeekerId);

    @Query("""
        SELECT i FROM Interview i
        JOIN FETCH i.application a
        JOIN FETCH a.job j
        JOIN FETCH j.recruiter r
        JOIN FETCH a.jobSeeker js
        JOIN FETCH js.user
        WHERE i.id = :id
        """)
    Optional<Interview> findByIdWithDetails(@Param("id") Long id);

    long countByApplicationJobRecruiterIdAndStatus(Long recruiterId, InterviewStatus status);

    long countByStatus(InterviewStatus status);
}
