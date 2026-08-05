package com.cadence;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Entry point for the Cadence backend. {@code @ConfigurationPropertiesScan} picks up
 * {@code JwtProperties} (and any other {@code @ConfigurationProperties} class) without needing
 * each one manually registered; {@code @EnableAsync} supports fire-and-forget work like email
 * dispatch from {@code EmailServiceImpl} without blocking the calling request thread.
 */
@SpringBootApplication
@ConfigurationPropertiesScan
@EnableAsync
public class CadenceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CadenceApplication.class, args);
    }
}