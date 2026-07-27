package com.cadence;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.annotation.EnableTransactionManagement;

/**
 * CADENCE — Enterprise Multi-Vendor Fashion E-Commerce Marketplace.
 *
 * <p>This is the main entry point for the Cadence backend application.
 * The platform supports three roles: Super Admin, Seller, and Customer,
 * each with a dedicated set of REST APIs secured by role-based JWT auth.
 *
 * <p>Key platform capabilities:
 * <ul>
 *   <li>JWT authentication with access + refresh token rotation</li>
 *   <li>Role-based access control (RBAC) via Spring Security</li>
 *   <li>Multi-vendor product catalog with seller-scoped inventory</li>
 *   <li>Seller subscription lifecycle management with automated billing reminders</li>
 *   <li>Razorpay payment gateway integration for orders and subscriptions</li>
 *   <li>AWS S3-compatible object storage for product images and KYC documents</li>
 *   <li>Scheduled jobs for subscription expiry, reminders, and cleanup</li>
 * </ul>
 *
 * @author Cadence Engineering Team
 * @version 1.0.0
 */
@SpringBootApplication
@EnableJpaAuditing
@EnableScheduling
@EnableAsync
@EnableCaching
@EnableTransactionManagement
public class CadenceApplication {

    public static void main(String[] args) {
        SpringApplication.run(CadenceApplication.class, args);
    }
}