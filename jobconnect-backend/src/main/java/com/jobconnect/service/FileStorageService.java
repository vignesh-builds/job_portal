package com.jobconnect.service;

import com.jobconnect.config.StorageConfig;
import com.jobconnect.exception.FileStorageException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileStorageService {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final StorageConfig storageConfig;

    public String storeResumePdf(MultipartFile file) {
        validateNotEmpty(file);

        String contentType = file.getContentType();
        String originalFilename = StringUtils.cleanPath(
            file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf"
        );

        if (!"application/pdf".equalsIgnoreCase(contentType)
            || !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new FileStorageException("Only PDF files (.pdf) are allowed for resumes");
        }

        // Verify PDF magic header (%PDF-)
        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[5];
            int read = is.read(header);
            if (read < 5 || !"%PDF-".equals(new String(header))) {
                throw new FileStorageException("Invalid PDF file format");
            }
        } catch (IOException ex) {
            throw new FileStorageException("Could not verify uploaded PDF file", ex);
        }

        String storedFileName = UUID.randomUUID() + ".pdf";
        storeFile(file, storageConfig.getResumesLocation(), storedFileName);
        return storedFileName;
    }

    public String storeImage(MultipartFile file, boolean isLogo) {
        validateNotEmpty(file);

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new FileStorageException("Only JPG, PNG, or WEBP images are allowed");
        }

        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };

        String storedFileName = UUID.randomUUID() + ext;
        Path targetDir = isLogo ? storageConfig.getLogosLocation() : storageConfig.getAvatarsLocation();
        storeFile(file, targetDir, storedFileName);
        return storedFileName;
    }

    public Resource loadResumeAsResource(String storedFileName) {
        try {
            Path filePath = storageConfig.getResumesLocation().resolve(storedFileName).normalize();
            if (!filePath.startsWith(storageConfig.getResumesLocation())) {
                throw new FileStorageException("Invalid file path access");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            }
            throw new FileStorageException("Resume file not found: " + storedFileName);
        } catch (MalformedURLException ex) {
            throw new FileStorageException("Invalid resume file path", ex);
        }
    }

    public void deleteResumeFile(String storedFileName) {
        if (storedFileName == null || storedFileName.isBlank()) {
            return;
        }
        try {
            Path filePath = storageConfig.getResumesLocation().resolve(storedFileName).normalize();
            if (filePath.startsWith(storageConfig.getResumesLocation())) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ex) {
            log.warn("Failed to delete old resume file {}: {}", storedFileName, ex.getMessage());
        }
    }

    private void validateNotEmpty(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileStorageException("Please select a non-empty file to upload");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new FileStorageException("File size must not exceed 5MB");
        }
    }

    private void storeFile(MultipartFile file, Path targetDirectory, String storedFileName) {
        try {
            Path destination = targetDirectory.resolve(storedFileName).normalize();
            if (!destination.startsWith(targetDirectory)) {
                throw new FileStorageException("Invalid destination file path");
            }
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, destination, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new FileStorageException("Failed to store uploaded file", ex);
        }
    }
}
