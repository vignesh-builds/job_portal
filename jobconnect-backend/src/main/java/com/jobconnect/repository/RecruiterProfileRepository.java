package com.jobconnect.repository;

import com.jobconnect.entity.RecruiterProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RecruiterProfileRepository extends JpaRepository<RecruiterProfile, Long> {

    Optional<RecruiterProfile> findByUserId(Long userId);

    @Query("SELECT r FROM RecruiterProfile r JOIN FETCH r.user WHERE r.user.id = :userId")
    Optional<RecruiterProfile> findByUserIdWithUser(@Param("userId") Long userId);

    @Query("""
        SELECT r FROM RecruiterProfile r
        WHERE r.user.isActive = true
          AND (:keyword IS NULL OR :keyword = '' OR
               LOWER(r.companyName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(r.industry) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(r.companyLocation) LIKE LOWER(CONCAT('%', :keyword, '%')))
        """)
    Page<RecruiterProfile> searchCompanies(@Param("keyword") String keyword, Pageable pageable);
}
