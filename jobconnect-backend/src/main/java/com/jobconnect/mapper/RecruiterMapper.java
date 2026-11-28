package com.jobconnect.mapper;

import com.jobconnect.dto.response.RecruiterProfileResponse;
import com.jobconnect.entity.RecruiterProfile;
import org.springframework.stereotype.Component;

@Component
public class RecruiterMapper {

    public RecruiterProfileResponse toProfileResponse(RecruiterProfile profile, long activeJobsCount) {
        return RecruiterProfileResponse.builder()
            .id(profile.getId())
            .userId(profile.getUser().getId())
            .fullName(profile.getUser().getFullName())
            .email(profile.getUser().getEmail())
            .companyName(profile.getCompanyName())
            .companyLogoUrl(profile.getCompanyLogoUrl())
            .companyWebsite(profile.getCompanyWebsite())
            .industry(profile.getIndustry())
            .companyDescription(profile.getCompanyDescription())
            .companyLocation(profile.getCompanyLocation())
            .companySize(profile.getCompanySize())
            .isVerified(profile.getIsVerified())
            .activeJobsCount(activeJobsCount)
            .updatedAt(profile.getUpdatedAt())
            .build();
    }
}
