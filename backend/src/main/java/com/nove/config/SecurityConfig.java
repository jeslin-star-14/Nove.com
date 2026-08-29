package com.nove.config;

import com.nove.security.CustomAccessDeniedHandler;
import com.nove.security.CustomAuthenticationEntryPoint;
import com.nove.security.filter.JwtAuthenticationFilter;
import com.nove.security.filter.RateLimitingFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Lazy;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

/**
 * Central Spring Security configuration for the Nove platform.
 *
 * <p>Defines the HTTP security filter chain, wires the custom JWT
 * authentication filter ahead of Spring's default username/password
 * filter, and declares URL-pattern-based authorization rules for the
 * three platform roles: {@code ROLE_SUPER_ADMIN}, {@code ROLE_SELLER},
 * and {@code ROLE_CUSTOMER}.
 *
 * <p>Method-level security ({@code @PreAuthorize}) is also enabled via
 * {@link EnableMethodSecurity} so individual service/controller methods
 * can further restrict access beyond the coarse URL-pattern rules below.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    private final UserDetailsService userDetailsService;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RateLimitingFilter rateLimitingFilter;
    private final CustomAuthenticationEntryPoint authenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;
    private final CorsConfigurationSource corsConfigurationSource;
    private final PasswordEncoder passwordEncoder;

    public SecurityConfig(
            @Lazy UserDetailsService userDetailsService,
            @Lazy JwtAuthenticationFilter jwtAuthenticationFilter,
            RateLimitingFilter rateLimitingFilter,
            CustomAuthenticationEntryPoint authenticationEntryPoint,
            CustomAccessDeniedHandler accessDeniedHandler,
            CorsConfigurationSource corsConfigurationSource,
            PasswordEncoder passwordEncoder) {
        this.userDetailsService = userDetailsService;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.rateLimitingFilter = rateLimitingFilter;
        this.authenticationEntryPoint = authenticationEntryPoint;
        this.accessDeniedHandler = accessDeniedHandler;
        this.corsConfigurationSource = corsConfigurationSource;
        this.passwordEncoder = passwordEncoder;
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }

    @Bean
    @Lazy
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // Stateless REST API: disable CSRF (mitigated instead by JWT + SameSite cookies where used)
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            .exceptionHandling(handler -> handler
                .authenticationEntryPoint(authenticationEntryPoint)
                .accessDeniedHandler(accessDeniedHandler))

            .authorizeHttpRequests(auth -> auth
                // ── Public endpoints ──────────────────────────────────────
                .requestMatchers(
                    "/api/auth/**",
                    "/auth/**",
                    "/api/products/**",
                    "/products/**",
                    "/api/public/**",
                    "/public/**",
                    "/api/categories/**",
                    "/categories/**",
                    "/api/sellers/register",
                    "/sellers/register",
                    "/api/search/**",
                    "/search/**",
                    "/actuator/health",
                    "/actuator/info",
                    "/swagger-ui/**",
                    "/v3/api-docs/**"
                ).permitAll()

                // ── Super Admin only ──────────────────────────────────────
                .requestMatchers("/api/admin/**", "/admin/**").hasRole("ADMIN")

                // ── Seller only ───────────────────────────────────────────
                .requestMatchers("/seller/**", "/api/seller/**").hasRole("SELLER")

                // ── Customer only ─────────────────────────────────────────
                .requestMatchers("/customer/**", "/api/customer/**").hasRole("CUSTOMER")

                // ── Shared authenticated endpoints (notifications, files) ─
                .requestMatchers("/notifications/**", "/files/**").authenticated()

                // ── Razorpay webhook (verified via signature, not JWT) ────
                .requestMatchers("/webhooks/**").permitAll()

                .anyRequest().authenticated())

            .authenticationProvider(authenticationProvider())

            // Rate limiting runs first to shed abusive traffic before JWT parsing
            .addFilterBefore(rateLimitingFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterAfter(jwtAuthenticationFilter, RateLimitingFilter.class);

        return http.build();
    }
}