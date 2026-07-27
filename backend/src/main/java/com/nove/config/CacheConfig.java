package com.cadence.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * Application-wide cache configuration backed by Caffeine.
 *
 * <p>Caching is applied selectively to read-heavy, slow-changing data
 * that does not need to be strongly consistent on every request —
 * category trees, the active subscription-plan list, and public seller
 * shop profiles are the primary targets, each declared as a named cache
 * below so individual {@code @Cacheable("categories")} annotations
 * elsewhere in the service layer resolve to the correct eviction policy.
 *
 * <p>Caches are intentionally <b>not</b> used for per-user data (cart,
 * orders, notifications) or anything the admin/seller approval and
 * subscription-blocking workflows depend on being immediately visible —
 * those paths read directly from the database to avoid serving stale
 * authorization-relevant state.
 */
@Configuration
@EnableCaching
public class CacheConfig {

    /** Logical cache names used across the service layer via {@code @Cacheable(CacheNames.X)}. */
    public static final class CacheNames {
        public static final String CATEGORIES = "categories";
        public static final String SUBCATEGORIES = "subcategories";
        public static final String SUBSCRIPTION_PLANS = "subscriptionPlans";
        public static final String SELLER_PUBLIC_PROFILE = "sellerPublicProfile";
        public static final String PLATFORM_SETTINGS = "platformSettings";
        public static final String ACTIVE_BANNERS = "activeBanners";
        public static final String PRODUCT_DETAIL = "productDetail";

        private CacheNames() {}
    }

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager manager = new CaffeineCacheManager(
            CacheNames.CATEGORIES,
            CacheNames.SUBCATEGORIES,
            CacheNames.SUBSCRIPTION_PLANS,
            CacheNames.SELLER_PUBLIC_PROFILE,
            CacheNames.PLATFORM_SETTINGS,
            CacheNames.ACTIVE_BANNERS,
            CacheNames.PRODUCT_DETAIL
        );

        // Default policy for caches without a dedicated builder below:
        // short-lived, capped in size to bound memory under load.
        manager.setCaffeine(defaultCaffeineBuilder());

        // Per-cache overrides for entries with materially different
        // freshness requirements than the default.
        manager.registerCustomCache(CacheNames.PLATFORM_SETTINGS,
            Caffeine.newBuilder()
                .expireAfterWrite(30, TimeUnit.MINUTES)
                .maximumSize(1)
                .build());

        manager.registerCustomCache(CacheNames.PRODUCT_DETAIL,
            Caffeine.newBuilder()
                .expireAfterWrite(2, TimeUnit.MINUTES)
                .maximumSize(5_000)
                .build());

        return manager;
    }

    private Caffeine<Object, Object> defaultCaffeineBuilder() {
        return Caffeine.newBuilder()
            .expireAfterWrite(10, TimeUnit.MINUTES)
            .maximumSize(1_000)
            .recordStats();
    }
}