
package com.jobconnect.service;

import com.jobconnect.config.StorageConfig;
import com.jobconnect.exception.FileStorageException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.Set;
import java.util.UUID;

import org.springframework.http.HttpMethod;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileStorageService {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;

    private static final Set<String> ALLOWED_IMAGE_TYPES =
        Set.of("image/jpeg", "image/png", "image/webp");

    private final StorageConfig storageConfig;

    private RestClient createStorageClient() {
        return RestClient.builder()
            .baseUrl(storageConfig.getSupabaseUrl() + "/storage/v1")
            .defaultHeader("apikey", storageConfig.getSupabaseKey())
            .defaultHeader("Authorization", "Bearer " + storageConfig.getSupabaseKey())
            .build();
    }

    public String storeResumePdf(MultipartFile file) {
        validateNotEmpty(file);

        String contentType = file.getContentType();
        String originalFilename = StringUtils.cleanPath(
            file.getOriginalFilename() != null
                ? file.getOriginalFilename()
                : "resume.pdf"
        );

        if (!"application/pdf".equalsIgnoreCase(contentType)
            || !originalFilename.toLowerCase().endsWith(".pdf")) {
            throw new FileStorageException(
                "Only PDF files (.pdf) are allowed for resumes"
            );
        }

        try (InputStream is = file.getInputStream()) {
            byte[] header = new byte[5];
            int read = is.read(header);

            if (read < 5 || !"%PDF-".equals(new String(header))) {
                throw new FileStorageException("Invalid PDF file format");
            }
        } catch (IOException ex) {
            throw new FileStorageException(
                "Could not verify uploaded PDF file", ex
            );
        }

        String storedFileName = UUID.randomUUID() + ".pdf";

        uploadToSupabase(
            storageConfig.getBucketResumes(),
            storedFileName,
            file,
            "application/pdf"
        );

        return storedFileName;
    }

    public String storeImage(MultipartFile file, boolean isLogo) {
        validateNotEmpty(file);

        String contentType = file.getContentType();

        if (contentType == null
            || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new FileStorageException(
                "Only JPG, PNG, or WEBP images are allowed"
            );
        }

        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };

        String storedFileName = UUID.randomUUID() + ext;

        uploadToSupabase(
            storageConfig.getBucketFiles(),
            (isLogo ? "logos/" : "avatars/") + storedFileName,
            file,
            contentType
        );

        return storedFileName;
    }

    private void uploadToSupabase(
        String bucket,
        String objectPath,
        MultipartFile file,
        String contentType
    ) {
        try {
            createStorageClient()
                .post()
                .uri("/object/{bucket}/{path}", bucket, objectPath)
                .header("Content-Type", contentType)
                .header("x-upsert", "true")
                .body(file.getBytes())
                .retrieve()
                .toBodilessEntity();

        } catch (Exception ex) {
            log.error("Supabase upload failed for bucket {}: {}", bucket, ex.getMessage());
            throw new FileStorageException(
                "Failed to upload file to cloud storage", ex
            );
        }
    }

    public Resource loadResumeAsResource(String storedFileName) {
        if (storedFileName == null
            || storedFileName.isBlank()
            || storedFileName.contains("/")
            || storedFileName.contains("\\")
            || storedFileName.contains("..")) {
            throw new FileStorageException("Invalid resume file name");
        }

        try {
            byte[] fileBytes = createStorageClient()
                .get()
                .uri("/object/{bucket}/{fileName}",
                    storageConfig.getBucketResumes(),
                    storedFileName)
                .retrieve()
                .body(byte[].class);

            if (fileBytes == null || fileBytes.length == 0) {
                throw new FileStorageException("Resume file is empty");
            }

            return new ByteArrayResource(fileBytes);

        } catch (Exception ex) {
            log.error("Supabase resume download failed: {}", ex.getMessage());
            throw new FileStorageException(
                "Failed to download resume from cloud storage", ex
            );
        }
    }

    
public void deleteResumeFile(String storedFileName) {

    if (storedFileName == null || storedFileName.isBlank()) {
        return;
    }

    if (storedFileName.contains("/")
            || storedFileName.contains("\\")
            || storedFileName.contains("..")) {
        throw new FileStorageException("Invalid resume file name");
    }

    try {
        createStorageClient()
            .method(HttpMethod.DELETE)
            .uri("/object/{bucket}",
                storageConfig.getBucketResumes())
            .contentType(MediaType.APPLICATION_JSON)
            .body(Map.of("prefixes", List.of(storedFileName)))
            .retrieve()
            .toBodilessEntity();

        log.info("Resume successfully deleted from Supabase: {}",
            storedFileName);

    } catch (Exception ex) {

        log.error(
            "Supabase resume deletion failed. File: {}. Error: {}",
            storedFileName,
            ex.getMessage(),
            ex
        );

        throw new FileStorageException(
            "Failed to delete resume from cloud storage",
            ex
        );
    }
}


    public String getPublicFileUrl(String objectPath) {
    return storageConfig.getSupabaseUrl()
        + "/storage/v1/object/public/"
        + storageConfig.getBucketFiles()
        + "/"
        + objectPath;
}

    private void validateNotEmpty(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileStorageException(
                "Please select a non-empty file to upload"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new FileStorageException(
                "File size must not exceed 5MB"
            );
        }
    }
}
