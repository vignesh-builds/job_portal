package com.jobconnect.entity;

import com.jobconnect.entity.enums.ExperienceLevel;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "job_seeker_profiles")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobSeekerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "phone", length = 25)
    private String phone;

    @Column(name = "profile_photo_url", length = 500)
    private String profilePhotoUrl;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "location", length = 150)
    private String location;

    @Column(name = "headline", length = 200)
    private String headline;

    @Column(name = "summary", columnDefinition = "TEXT")
    private String summary;

    @Column(name = "skills", columnDefinition = "TEXT")
    private String skills;

    @Column(name = "degree", length = 120)
    private String degree;

    @Column(name = "college", length = 180)
    private String college;

    @Column(name = "graduation_year")
    private Integer graduationYear;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "experience_level", nullable = false, length = 30)
    private ExperienceLevel experienceLevel = ExperienceLevel.FRESHER;

    @Column(name = "work_experience", columnDefinition = "TEXT")
    private String workExperience;

    @Column(name = "portfolio_url", length = 300)
    private String portfolioUrl;

    @Column(name = "github_url", length = 300)
    private String githubUrl;

    @Column(name = "linkedin_url", length = 300)
    private String linkedinUrl;

    @Builder.Default
    @Column(name = "completion_percentage", nullable = false)
    private Integer completionPercentage = 20;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToOne(mappedBy = "jobSeeker", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private Resume resume;

    @Builder.Default
    @OneToMany(mappedBy = "jobSeeker", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<JobApplication> applications = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "jobSeeker", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<SavedJob> savedJobs = new ArrayList<>();

    public void recalculateCompletionPercentage() {
        int score = 20;
        if (hasText(phone)) score += 8;
        if (hasText(location)) score += 8;
        if (hasText(headline)) score += 8;
        if (hasText(summary)) score += 10;
        if (hasText(skills)) score += 12;
        if (hasText(degree) && hasText(college)) score += 10;
        if (hasText(workExperience) || experienceLevel != null) score += 8;
        if (hasText(githubUrl) || hasText(linkedinUrl) || hasText(portfolioUrl)) score += 6;
        if (resume != null) score += 10;
        this.completionPercentage = Math.min(score, 100);
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
