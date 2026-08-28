package com.nove.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Extracted PasswordEncoder configuration to break circular dependency between
 * SecurityConfig and UserService.
 */
@Configuration
public class PasswordEncoderConfig {

    /**
     * BCrypt is used for password hashing platform-wide, per the
     * security requirements. Cost factor 12 balances hashing security
     * against authentication latency under load.
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}
