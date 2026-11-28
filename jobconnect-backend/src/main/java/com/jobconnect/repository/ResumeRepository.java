package com.jobconnect.repository;

import com.jobconnect.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {

    Optional<Resume> findByJobSeekerId(Long jobSeekerId);

    Optional<Resume> findByJobSeekerUserId(Long userId);

    void deleteByJobSeekerId(Long jobSeekerId);
}
