package com.jobconnect.repository;

import com.jobconnect.entity.JobSeekerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface JobSeekerProfileRepository extends JpaRepository<JobSeekerProfile, Long> {

    Optional<JobSeekerProfile> findByUserId(Long userId);

    @Query("SELECT p FROM JobSeekerProfile p JOIN FETCH p.user LEFT JOIN FETCH p.resume WHERE p.user.id = :userId")
    Optional<JobSeekerProfile> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("SELECT p FROM JobSeekerProfile p JOIN FETCH p.user LEFT JOIN FETCH p.resume WHERE p.id = :id")
    Optional<JobSeekerProfile> findByIdWithDetails(@Param("id") Long id);
}
