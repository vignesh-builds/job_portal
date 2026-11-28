package com.jobconnect.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebMvcConfig implements WebMvcConfigurer {

    private final StorageConfig storageConfig;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String logosPath = storageConfig.getLogosLocation().toUri().toString();
        String avatarsPath = storageConfig.getAvatarsLocation().toUri().toString();

        registry.addResourceHandler("/uploads/logos/**")
            .addResourceLocations(logosPath);
        registry.addResourceHandler("/uploads/avatars/**")
            .addResourceLocations(avatarsPath);
    }
}
