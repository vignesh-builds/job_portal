package com.jobconnect.mapper;

import com.jobconnect.dto.response.UserResponse;
import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.Role;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

    public UserResponse toUserResponse(User user) {
        Long profileId = null;
        String companyName = null;
        Integer completionPercentage = null;

        if (user.getRole() == Role.JOB_SEEKER && user.getJobSeekerProfile() != null) {
            profileId = user.getJobSeekerProfile().getId();
            completionPercentage = user.getJobSeekerProfile().getCompletionPercentage();
        } else if (user.getRole() == Role.RECRUITER && user.getRecruiterProfile() != null) {
            profileId = user.getRecruiterProfile().getId();
            companyName = user.getRecruiterProfile().getCompanyName();
        }

        return UserResponse.builder()
            .id(user.getId())
            .fullName(user.getFullName())
            .email(user.getEmail())
            .role(user.getRole())
            .isActive(user.getIsActive())
            .emailVerified(user.getEmailVerified())
            .profileId(profileId)
            .companyName(companyName)
            .completionPercentage(completionPercentage)
            .createdAt(user.getCreatedAt())
            .build();
    }
}
