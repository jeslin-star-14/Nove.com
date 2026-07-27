package com.cadence.config;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Bucket4j token-bucket rate limiting configuration for the Cadence API.
 *
 * <p>Rate limiting is enforced at the HTTP filter layer
 * ({@link com.cadence.security.filter.RateLimitingFilter}) before
 * Spring Security authenticates a request, so even unauthenticated
 * traffic that never reaches a controller is shed cleanly.
 *
 * <p>Two distinct limit tiers are defined:
 * <ul>
 *   <li><b>General tier</b> — applied to every endpoint.
 *       Configured by {@code app.security.rate-limit.requests-per-minute}
 *       (default: 100 requests/minute per IP).</li>
 *   <li><b>Auth tier</b> — applied only to {@code /auth/login},
 *       {@code /auth/register}, and {@code /auth/forgot-password}.
 *       Configured by {@code app.security.rate-limit.auth-requests-per-minute}
 *       (default: 10 requests/minute per IP) to mitigate credential
 *       stuffing and brute-force attacks.</li>
 * </ul>
 *
 * <p>Buckets are stored in a {@link ConcurrentHashMap} keyed by client
 * IP address and lazily created on first request. This in-process
 * strategy is sufficient for single-instance deployments. For
 * horizontally scaled deployments, replace the map with a shared
 * Redis-backed bucket store using {@code bucket4j-redis}.
 */
@Configuration
public class RateLimitingConfig {

    @Value("${app.security.rate-limit.requests-per-minute:100}")
    private int requestsPerMinute;

    @Value("${app.security.rate-limit.auth-requests-per-minute:10}")
    private int authRequestsPerMinute;

    /**
     * Thread-safe map of general-tier buckets, one per client IP.
     * Exposed as a bean so {@link com.cadence.security.filter.RateLimitingFilter}
     * can call {@link #resolveBucket(String)} without holding its own state.
     */
    @Bean(name = "generalBucketCache")
    public Map<String, Bucket> generalBucketCache() {
        return new ConcurrentHashMap<>();
    }

    /**
     * Thread-safe map of auth-tier buckets, one per client IP.
     * Separate from the general cache so the stricter quota does not
     * count against a client's normal API allowance.
     */
    @Bean(name = "authBucketCache")
    public Map<String, Bucket> authBucketCache() {
        return new ConcurrentHashMap<>();
    }

    /**
     * Resolves (or lazily creates) the general-tier {@link Bucket} for
     * the given client IP address.
     *
     * @param clientIp the resolved remote address of the incoming request
     * @return a token-bucket that enforces the general rate limit
     */
    public Bucket resolveGeneralBucket(String clientIp, Map<String, Bucket> cache) {
        return cache.computeIfAbsent(clientIp, ip -> buildBucket(requestsPerMinute));
    }

    /**
     * Resolves (or lazily creates) the auth-tier {@link Bucket} for
     * the given client IP address.
     *
     * @param clientIp the resolved remote address of the incoming request
     * @return a token-bucket that enforces the stricter auth rate limit
     */
    public Bucket resolveAuthBucket(String clientIp, Map<String, Bucket> cache) {
        return cache.computeIfAbsent(clientIp, ip -> buildBucket(authRequestsPerMinute));
    }

    // ── Public accessors for the filter to read configured limits ────────────

    public int getRequestsPerMinute() {
        return requestsPerMinute;
    }

    public int getAuthRequestsPerMinute() {
        return authRequestsPerMinute;
    }

    // ── Internal factory ─────────────────────────────────────────────────────

    /**
     * Constructs a token-bucket with a greedy refill strategy:
     * {@code capacity} tokens are added continuously over 60 seconds
     * (rather than all at once at the top of each minute), which
     * smooths traffic and avoids burst spikes at refill boundaries.
     *
     * @param capacityPerMinute maximum tokens (requests) allowed per minute
     * @return a configured {@link Bucket}
     */
    private Bucket buildBucket(int capacityPerMinute) {
        Bandwidth limit = Bandwidth.classic(
            capacityPerMinute,
            Refill.greedy(capacityPerMinute, Duration.ofMinutes(1))
        );
        return Bucket.builder().addLimit(limit).build();
    }
}