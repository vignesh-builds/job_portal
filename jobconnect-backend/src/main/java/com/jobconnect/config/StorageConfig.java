
package com.jobconnect.config;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
@Getter
public class StorageConfig {

    @Value("${app.storage.supabase-url}")
    private String supabaseUrl;

    @Value("${app.storage.supabase-key}")
    private String supabaseKey;

    @Value("${app.storage.bucket-files}")
    private String bucketFiles;

    @Value("${app.storage.bucket-resumes}")
    private String bucketResumes;
}
