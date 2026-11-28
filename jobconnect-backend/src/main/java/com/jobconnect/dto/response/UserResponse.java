package com.jobconnect.dto.response;

import com.jobconnect.entity.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private Role role;
    private Boolean isActive;
    private Boolean emailVerified;
    private Long profileId;
    private String companyName;
    private Integer completionPercentage;
    private Instant createdAt;
}
