package com.jobconnect.repository;

import com.jobconnect.entity.Job;
import com.jobconnect.entity.enums.ApprovalStatus;
import com.jobconnect.entity.enums.ExperienceLevel;
import com.jobconnect.entity.enums.JobStatus;
import com.jobconnect.entity.enums.JobType;
import com.jobconnect.entity.enums.WorkMode;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public final class JobSpecification {

    private JobSpecification() {
    }

    public static Specification<Job> filterPublicJobs(
        String keyword,
        String skill,
        String location,
        String company,
        JobType jobType,
        WorkMode workMode,
        ExperienceLevel experienceLevel,
        BigDecimal minSalary,
        Instant postedAfter
    ) {
        return (root, query, cb) -> {
            if (Long.class != query.getResultType() && long.class != query.getResultType()) {
                root.fetch("recruiter", JoinType.INNER);
            }

            List<Predicate> predicates = new ArrayList<>();

            predicates.add(cb.equal(root.get("approvalStatus"), ApprovalStatus.APPROVED));
            predicates.add(cb.equal(root.get("status"), JobStatus.ACTIVE));
            predicates.add(cb.greaterThanOrEqualTo(root.get("applicationDeadline"), LocalDate.now()));

            if (hasText(keyword)) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descMatch = cb.like(cb.lower(root.get("description")), pattern);
                Predicate skillsMatch = cb.like(cb.lower(root.get("requiredSkills")), pattern);
                Predicate companyMatch = cb.like(cb.lower(root.get("recruiter").get("companyName")), pattern);
                predicates.add(cb.or(titleMatch, descMatch, skillsMatch, companyMatch));
            }

            if (hasText(skill)) {
                String skillPattern = "%" + skill.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("requiredSkills")), skillPattern));
            }

            if (hasText(location)) {
                String locPattern = "%" + location.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("location")), locPattern));
            }

            if (hasText(company)) {
                String compPattern = "%" + company.trim().toLowerCase() + "%";
                predicates.add(cb.like(cb.lower(root.get("recruiter").get("companyName")), compPattern));
            }

            if (jobType != null) {
                predicates.add(cb.equal(root.get("jobType"), jobType));
            }

            if (workMode != null) {
                predicates.add(cb.equal(root.get("workMode"), workMode));
            }

            if (experienceLevel != null) {
                predicates.add(cb.equal(root.get("experienceLevel"), experienceLevel));
            }

            if (minSalary != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("maxSalary"), minSalary));
            }

            if (postedAfter != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), postedAfter));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(String str) {
        return str != null && !str.trim().isEmpty();
    }
}
