package com.jobconnect.config;

import jakarta.annotation.PostConstruct;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
@Getter
@Slf4j
public class StorageConfig {

    @Value("${app.storage.upload-dir:./uploads}")
    private String uploadDir;

    private Path rootLocation;
    private Path resumesLocation;
    private Path logosLocation;
    private Path avatarsLocation;

    @PostConstruct
    public void init() {
        try {
            this.rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
            this.resumesLocation = this.rootLocation.resolve("resumes");
            this.logosLocation = this.rootLocation.resolve("logos");
            this.avatarsLocation = this.rootLocation.resolve("avatars");

            Files.createDirectories(this.resumesLocation);
            Files.createDirectories(this.logosLocation);
            Files.createDirectories(this.avatarsLocation);

            log.info("Initialized file storage directories at: {}", this.rootLocation);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize file storage directories", ex);
        }
    }
}
