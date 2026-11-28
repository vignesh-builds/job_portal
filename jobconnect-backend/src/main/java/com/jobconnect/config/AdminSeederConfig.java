package com.jobconnect.config;

import com.jobconnect.entity.User;
import com.jobconnect.entity.enums.Role;
import com.jobconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class AdminSeederConfig {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@jobconnect.com}")
    private String adminEmail;

    @Value("${app.admin.password:Admin@12345}")
    private String adminPassword;

    @Value("${app.admin.full-name:System Administrator}")
    private String adminFullName;

    @Bean
    public CommandLineRunner seedInitialAdmin() {
        return args -> {
            if (userRepository.existsByEmailIgnoreCase(adminEmail)) {
                log.info("Admin account already initialized for {}", adminEmail);
                return;
            }

            User admin = User.builder()
                .fullName(adminFullName)
                .email(adminEmail.trim().toLowerCase())
                .password(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .isActive(true)
                .emailVerified(true)
                .build();

            userRepository.save(admin);
            log.info("Initialized default ADMIN account: {}", adminEmail);
        };
    }
}
