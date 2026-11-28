package com.jobconnect.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecruiterProfileResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String companyName;
    private String companyLogoUrl;
    private String companyWebsite;
    private String industry;
    private String companyDescription;
    private String companyLocation;
    private String companySize;
    private Boolean isVerified;
    private long activeJobsCount;
    private Instant updatedAt;
}
