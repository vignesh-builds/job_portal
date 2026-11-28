package com.jobconnect.service;

import com.jobconnect.dto.request.ForgotPasswordRequest;
import com.jobconnect.dto.request.LoginRequest;
import com.jobconnect.dto.request.RegisterRequest;
import com.jobconnect.dto.request.ResetPasswordRequest;
import com.jobconnect.dto.response.AuthResponse;
import com.jobconnect.dto.response.UserResponse;
import com.jobconnect.entity.JobSeekerProfile;
import com.jobconnect.entity.RecruiterProfile;
import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.Role;
import com.jobconnect.exception.BadRequestException;
import com.jobconnect.exception.DuplicateResourceException;
import com.jobconnect.exception.ResourceNotFoundException;
import com.jobconnect.mapper.UserMapper;
import com.jobconnect.repository.JobSeekerProfileRepository;
import com.jobconnect.repository.RecruiterProfileRepository;
import com.jobconnect.repository.UserRepository;
import com.jobconnect.security.CustomUserDetails;
import com.jobconnect.security.JwtService;
import com.jobconnect.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final JobSeekerProfileRepository jobSeekerProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserMapper userMapper;
    private final SecurityUtils securityUtils;
    private final EmailService emailService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getRole() == Role.ADMIN) {
            throw new BadRequestException("ADMIN accounts cannot be created through public registration");
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email address already exists");
        }

        User user = User.builder()
            .fullName(request.getFullName().trim())
            .email(normalizedEmail)
            .password(passwordEncoder.encode(request.getPassword()))
            .role(request.getRole())
            .isActive(true)
            .emailVerified(true)
            .build();

        User savedUser = userRepository.save(user);

        if (savedUser.getRole() == Role.JOB_SEEKER) {
            JobSeekerProfile profile = JobSeekerProfile.builder()
                .user(savedUser)
                .build();
            profile.recalculateCompletionPercentage();
            jobSeekerProfileRepository.save(profile);
            savedUser.setJobSeekerProfile(profile);
        } else if (savedUser.getRole() == Role.RECRUITER) {
            String companyName = (request.getCompanyName() != null && !request.getCompanyName().isBlank())
                ? request.getCompanyName().trim()
                : savedUser.getFullName() + " Technologies";

            RecruiterProfile recruiterProfile = RecruiterProfile.builder()
                .user(savedUser)
                .companyName(companyName)
                .industry(request.getIndustry())
                .companyLocation(request.getCompanyLocation())
                .companyWebsite(request.getCompanyWebsite())
                .companySize(request.getCompanySize())
                .companyDescription(request.getCompanyDescription())
                .isVerified(false)
                .build();
            recruiterProfileRepository.save(recruiterProfile);
            savedUser.setRecruiterProfile(recruiterProfile);
        }

        CustomUserDetails userDetails = new CustomUserDetails(savedUser);
        String jwt = jwtService.generateToken(userDetails);

        log.info("Registered new user with email {} and role {}", normalizedEmail, savedUser.getRole());

        return AuthResponse.builder()
            .accessToken(jwt)
            .tokenType("Bearer")
            .expiresInMs(jwtService.getJwtExpirationMs())
            .user(userMapper.toUserResponse(savedUser))
            .build();
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
            .orElseThrow(() -> new ResourceNotFoundException("User account not found"));

        String jwt = jwtService.generateToken(userDetails);

        return AuthResponse.builder()
            .accessToken(jwt)
            .tokenType("Bearer")
            .expiresInMs(jwtService.getJwtExpirationMs())
            .user(userMapper.toUserResponse(user))
            .build();
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        Long userId = securityUtils.getCurrentUserId();
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
        return userMapper.toUserResponse(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            user.setResetTokenExpiry(Instant.now().plus(30, ChronoUnit.MINUTES));
            userRepository.save(user);

            emailService.sendPasswordResetEmail(user.getEmail(), user.getFullName(), token);
            log.info("Generated password reset token for {}", normalizedEmail);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match");
        }

        User user = userRepository.findByResetToken(request.getToken().trim())
            .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        log.info("Password successfully reset for user {}", user.getEmail());
    }
}
