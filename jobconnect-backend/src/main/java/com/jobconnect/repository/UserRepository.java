
package com.jobconnect.repository;

import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    Optional<User> findByResetToken(String resetToken);

    long countByRole(Role role);

    long countByIsActiveTrue();

    @EntityGraph(attributePaths = {"jobSeekerProfile", "recruiterProfile"})
    @Query("""
        SELECT u FROM User u
        WHERE (:role IS NULL OR u.role = :role)
          AND (:isActive IS NULL OR u.isActive = :isActive)
          AND (:keyword IS NULL OR :keyword = '' OR
               LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')))
        """)
    Page<User> searchUsers(
        @Param("keyword") String keyword,
        @Param("role") Role role,
        @Param("isActive") Boolean isActive,
        Pageable pageable
    );
}
